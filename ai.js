let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function save(){
  localStorage.setItem("tasks",JSON.stringify(tasks));
}

function detectPriority(text){
  text = text.toLowerCase();

  if(
    text.includes("exam") ||
    text.includes("interview") ||
    text.includes("urgent") ||
    text.includes("assignment") ||
    text.includes("submit") ||
    text.includes("deadline") ||
    text.includes("tomorrow")
  ){
    return "High";
  }

  if(
    text.includes("project") ||
    text.includes("meeting") ||
    text.includes("presentation")
  ){
    return "Medium";
  }

  return "Low";
}

function addTask(){
  let text=document.getElementById("taskInput").value;
  let date=document.getElementById("dueDate").value;
  let category=document.getElementById("category").value;

  if(text===""){showToast("Please enter a task!");return;}

  tasks.push({
    text,
    date,
    category,
    priority:detectPriority(text),
    completed:false,
    created:new Date().toISOString()
  });

  save();
  render(tasks);
  document.getElementById("taskInput").value="";
}

function render(data){
  let list=document.getElementById("taskList");
  list.innerHTML="";

  data.forEach((t,i)=>{
    list.innerHTML+=`
      <div class="task ${t.priority} ${t.completed?'completed':''}">
        <strong>${t.text}</strong><br>
        Due: ${t.date||"No Date"}<br>
        Category: ${t.category}<br>
        Priority: ${t.priority}<br>
        <button onclick="toggleComplete(${i})">Complete</button>
        <button onclick="deleteTask(${i})">Delete</button>
      </div>
    `;
  });

  updateProgress();
  weeklyAnalytics();
  reminderCheck();
  weeklyGraph();
}

function toggleComplete(i){
  tasks[i].completed=!tasks[i].completed;
  save();
  render(tasks);
}

function deleteTask(i){
  tasks.splice(i,1);
  save();
  render(tasks);
}

function filterTasks(){
  let val=document.getElementById("filter").value;
  if(val==="All") render(tasks);
  else if(val==="Completed") render(tasks.filter(t=>t.completed));
  else render(tasks.filter(t=>!t.completed));
}

function updateProgress(){
  let done=tasks.filter(t=>t.completed).length;
  let total=tasks.length;
  let percent=total? (done/total)*100:0;
  document.getElementById("progressBar").style.width=percent+"%";
}

function weeklyAnalytics(){
  let now=new Date();
  let weekAgo=new Date();
  weekAgo.setDate(now.getDate()-7);

  let weekTasks=tasks.filter(t=>new Date(t.created)>=weekAgo);
  let completed=weekTasks.filter(t=>t.completed).length;

  document.getElementById("analytics").innerHTML=
  `📊 Last 7 Days: ${weekTasks.length} tasks added, ${completed} completed.`;
}

function reminderCheck(){
  let today=new Date().toISOString().split("T")[0];
  tasks.forEach(t=>{
    if(t.date===today && !t.completed){
      console.log("Reminder: Complete task - "+t.text);
    }
  });
}

function toggleDark(){
  document.body.classList.toggle("dark");
}

let chart;

function weeklyGraph(){
  let ctx = document.getElementById("weeklyChart").getContext("2d");

  let today = new Date();
  let labels = [];
  let dataPoints = [];

  for(let i=6;i>=0;i--){
    let day = new Date();
    day.setDate(today.getDate()-i);
    let dayStr = day.toISOString().split("T")[0];

    let dayTasks = tasks.filter(t =>
      t.created.split("T")[0] === dayStr
    );

    let completed = dayTasks.filter(t => t.completed).length;
    let total = dayTasks.length;

    let percent = total ? Math.round((completed/total)*100) : 0;

    labels.push(dayStr.slice(5));
    dataPoints.push(percent);
  }

  if(chart){
    chart.destroy();
  }

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Completion %",
        data: dataPoints,
        borderColor: "#6caec1",
        backgroundColor: "rgba(0,198,255,0.2)",
        tension: 0.7,
        fill: true,
        pointRadius: 5,
        pointBackgroundColor: "#00c6ff"
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { color: "#aaa" }
        },
        x: {
          ticks: { color: "#aaa" }
        }
      }
    }
  });
}

function showToast(message){
  let toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(()=>{
    toast.classList.remove("show");
  },3000);
}

function toggleGraph(){
  let graph = document.getElementById("graphContainer");
  if(graph.style.display === "none"){
    graph.style.display = "block";
  }else{
    graph.style.display = "none";
  }
}

render(tasks);


