const solveInputs = document.querySelectorAll(".solve");
const avgInput = document.getElementById("average");
const table = document.getElementById("rankingBody");
const avgTrue = document.getElementById("Avg");

const ageGroups = {
  '3x3 Cube':[
    {name:'Under 10',groupID:11,minAge:0,maxAge:9},
    {name:'Under 13',groupID:12,minAge:10,maxAge:12},
    {name:'Above 13',groupID:13,minAge:13,maxAge:17},
    {'name':'Adults','groupID':14,'minAge':18,'maxAge':100},
  ],
  '2x2 Cube':[
    {name:'Under 7',groupID:21,minAge:0,maxAge:6},
    {name:'Under 10',groupID:22,minAge:7,maxAge:9},
    {name:'Under 13',groupID:23,minAge:10,maxAge:12},
    {name:'Above 13',groupID:24,minAge:13,maxAge:17},
    {name:'Adults',groupID:25,minAge:18,maxAge:100},
  ],
  'Pyraminx':[
    {name:'Under 7',groupID:31,minAge:0,maxAge:6},
    {name:'Under 10',groupID:32,minAge:7,maxAge:9},
    {name:'Under 13',groupID:33,minAge:10,maxAge:12},
    {name:'Above 13',groupID:34,minAge:13,maxAge:17},
    {name:'Adults',groupID:35,minAge:18,maxAge:100},
  ],
  'Skewb':[
    {name:'Under 13',groupID:41,minAge:0,maxAge:12},
    {name:'Above 13',groupID:42,minAge:13,maxAge:17},
    {name:'Adults',groupID:43,minAge:18,maxAge:100},
  ]
}

let competitors = [];

solveInputs.forEach((input) => {
  input.addEventListener("input", calculateAverage);
});

function formatTimeInput(value) {

    // Keep only digits
    const digits = value.replace(/\D/g, "");

    if (digits.length === 0) return "";

    const num = digits.padStart(3, "0");

    if (digits.length <= 4) {
        // ss.cc
        const seconds = num.slice(0, -2);
        const centiseconds = num.slice(-2);
        return Number(seconds) + "." + centiseconds;
    }

    // mm:ss.cc
    const minutes = digits.slice(0, -4);
    const seconds = digits.slice(-4, -2);
    const centiseconds = digits.slice(-2);

    return `${(minutes)}:${seconds}.${centiseconds}`;
}

document.querySelectorAll(".solve").forEach(input => {

    input.addEventListener("input", function () {

        const cursor = this.selectionStart;

        this.value = formatTimeInput(this.value);
        calculateAverage();

        // Put cursor at end
        this.setSelectionRange(this.value.length, this.value.length);
    });

});

function parseTime(time) {

    if (!time) return NaN;

    // Handles mm:ss.cc
    if (time.includes(":")) {

        const [minutes, seconds] = time.split(":");

        return Number(minutes) * 60 + Number(seconds);
    }

    // Handles ss.cc
    return Number(time);
}

function formatTime(seconds) {

    const minutes = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(2);

    if (minutes > 0) {
        return `${Number(minutes)}:${secs.padStart(5, "0")}`;
    }

    return secs;
}

function calculateAverage() {
  let values = [];

  solveInputs.forEach((i) => {
    let v = parseTime(i.value);

    if (!isNaN(v)) values.push(v);
  });

  if (values.length !== 5) {
    avgInput.value = "";
    return;
  }

  let sorted = [...values].sort((a, b) => a - b);

  sorted.shift();
  sorted.pop();

  let avg = sorted.reduce((a, b) => a + b, 0) / 3;

  avgTrue.value = avg.toFixed(2);
  avgInput.value = formatTime(avg);
}

function getAgeGroup(event,age){
  const groups = ageGroups[event];
  for (const group of groups) {
    if (age>=group.minAge && age<=group.maxAge){
      return [group.name,group.groupID]
    }
  }
}

document.getElementById("submitBtn").addEventListener("click", () => {
  const name = document.getElementById("name").value.trim();
  const event = document.getElementById("event").value;
  const average = avgInput.value;
  const avgT = Number(avgTrue.value);
  const age = Number(document.getElementById("Age").value);
  const solves = []

  solveInputs.forEach((i)=>{
    let v = parseTime(i.value)
    solves.push(v)
  })

  const solvesHtml = solves.join(", ");

  if (name === ""|| age === "" || average === "") {
    alert("Please complete all fields.");
    return;
  }

  const [ageGroup, ageGroupID] = getAgeGroup(event,age)

  competitors.push({
    name,
    event,
    average,
    avgT,
    age,
    ageGroup,
    ageGroupID,
    solvesHtml,
  });

  competitors.sort((a, b) => a.avgT - b.avgT);
  competitors.sort((a, b) => a.ageGroupID - b.ageGroupID);
  console.log(competitors)
  renderTable();

  document.getElementById("name").value = "";
  avgInput.value = "";
  avgTrue.value = "";
  solveInputs.forEach((i) => (i.value = ""));
});

function renderTable() {
  table.innerHTML = "";

  competitors.forEach((c, index) => {
    table.innerHTML += `
<tr>
<td class="rank">${index + 1}</td>
<td>${c.name}</td>
<td>${c.event}</td>
<td>${c.average}</td>
<td>${c.age}</td>
<td>${c.ageGroup}</td>
<td>${c.solvesHtml}</td>
</tr>
`;
  });
}

document.getElementById("exportBtn").addEventListener('click', ()=>{
  const myData = competitors;
  const jsonString = JSON.stringify(myData,null,2);
  const blob = new Blob([jsonString], {type:'application/json'});
  const objURL = URL.createObjectURL(blob);
  const hiddenAnchor = document.createElement('a')
  hiddenAnchor.href = objURL;
  hiddenAnchor.download = 'user_profile.json';
  hiddenAnchor.click();
  URL.revokeObjectURL(objURL);
})

