async function categorizeTransaction(description) {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer YOUR_OPENAI_API_KEY"
    },
    body: JSON.stringify({
      model: "gpt-4",
      messages: [
        { role: "system", content: "You are an expert finance assistant." },
        { role: "user", content: `Categorize this expense: "${description}" (Options: Grocery, Rent, Bills, Entertainment, Others)` }
      ],
      temperature: 0
    })
  });
  
  const data = await response.json();
  return data.choices[0].message.content;
}


const balance = document.getElementById('balance');
const money_plus = document.getElementById('money-plus');
const money_minus = document.getElementById('money-minus');
const list = document.getElementById('list');
const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const ctx = document.getElementById('myChart').getContext('2d');

let chart;
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

function generateID() { return Math.floor(Math.random()*100000000); }

function addTransaction(e) {
  e.preventDefault();
  if(!text.value || !amount.value) return;

  const transaction = { id: generateID(), text: text.value, amount: +amount.value };
  transactions.push(transaction);
  updateLocalStorage();
  updateDOM();
  text.value=''; amount.value='';
}

function updateDOM(){
  list.innerHTML='';
  transactions.forEach(t=>{
    const sign=t.amount<0?'-':'+';
    const li=document.createElement('li');
    li.classList.add(t.amount<0?'minus':'plus');
    li.innerHTML=`${t.text} <span>${sign}₹${Math.abs(t.amount)}</span> <button class="delete-btn" onclick="removeTransaction(${t.id})">x</button>`;
    list.appendChild(li);
  });
  updateValues();
}

function updateValues(){
  const amounts=transactions.map(t=>t.amount);
  const total=amounts.reduce((a,b)=>a+b,0).toFixed(2);
  const income=amounts.filter(a=>a>0).reduce((a,b)=>a+b,0).toFixed(2);
  const expense=(amounts.filter(a=>a<0).reduce((a,b)=>a+b,0)*-1).toFixed(2);

  balance.innerText=`₹${total}`;
  money_plus.innerText=`+₹${income}`;
  money_minus.innerText=`-₹${expense}`;

  renderChart(income, expense);
}

function renderChart(income, expense){
  const data={ labels:['Income','Expense'], datasets:[{data:[income,expense], backgroundColor:['#4caf50','#f44336'], hoverOffset:8}]};
  if(chart) chart.destroy();
  chart=new Chart(ctx,{type:'doughnut', data:data, options:{cutout:'60%', plugins:{legend:{position:'bottom', labels:{color:'#333'}}}}});
}

function removeTransaction(id){
  transactions=transactions.filter(t=>t.id!==id);
  updateLocalStorage();
  updateDOM();
}

function updateLocalStorage(){ localStorage.setItem('transactions', JSON.stringify(transactions)); }

form.addEventListener('submit', addTransaction);
updateDOM();


