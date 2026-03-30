function setViewportHeight(){
  let vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);
}
setViewportHeight();
window.addEventListener('resize', setViewportHeight);

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);

/* GAME STATE */
let score=0, gameRunning=false, wrongAnswers=0, correctStreak=0;

let player={width:160,height:20,x:0,y:0};
let ai={width:160,height:20,x:0,y:0};

let ball={x:0,y:0,radius:12,vx:3,vy:3};

/* 20 QUESTIONS */
let questions=[
{q:"Sarcoma forms in what type of tissue?",a:["Bone or soft tissue","Blood","Skin","Brain"],c:0},
{q:"Sarcomas make up about what percent of adult cancers?",a:["1%","10%","25%","50%"],c:0},
{q:"Which tissue can sarcoma develop in?",a:["Muscle","Fat","Nerves","All of the above"],c:3},
{q:"Common early symptom?",a:["Painless lump","Sneezing","Hair loss","Cough"],c:0},
{q:"Which scan diagnoses sarcoma?",a:["MRI","X-ray","CT scan","All of the above"],c:3},
{q:"Chondrosarcoma develops from:",a:["Cartilage","Blood","Skin","Brain"],c:0},
{q:"Sarcomas are:",a:["Rare cancers","Common cancers","Viruses","Infections"],c:0},
{q:"Treatment may include:",a:["Surgery","Chemotherapy","Radiation","All of the above"],c:3},
{q:"Sarcomas may develop in:",a:["Bones","Muscles","Blood vessels","All of the above"],c:3},
{q:"Early detection:",a:["Improves survival","No effect","Impossible","Only children"],c:0},
{q:"Soft tissue sarcoma affects:",a:["Connective tissue","Teeth","Eyes","Brain"],c:0},
{q:"Sarcoma doctors:",a:["Oncologists","Dentists","Optometrists","Teachers"],c:0},
{q:"Sarcoma can occur:",a:["Anywhere","Only lungs","Only brain","Only skin"],c:0},
{q:"Tumor growth:",a:["Slow or fast","Only slow","Only fast","Never"],c:0},
{q:"Risk factor:",a:["Genetic conditions","Weather","Sugar","Sunburn"],c:0},
{q:"Diagnosis often uses:",a:["Biopsy","Vision test","Hearing test","Blood pressure"],c:0},
{q:"Bone sarcoma affects:",a:["Bones","Kidneys","Eyes","Skin"],c:0},
{q:"Who can get sarcoma?",a:["Any age","Only elderly","Only children","Only adults"],c:0},
{q:"Sarcoma spreads via:",a:["Bloodstream","Air","Water","Food"],c:0},
{q:"Sarcoma research helps:",a:["Improve treatments","Predict weather","Grow crops","Build robots"],c:0}
];

let keys={};
document.addEventListener("keydown",e=>keys[e.key]=true);
document.addEventListener("keyup",e=>keys[e.key]=false);

/* PADDLE CONTROL */
function movePaddle(x){
  player.x = x - player.width/2;
  player.x = Math.max(0, Math.min(canvas.width-player.width, player.x));
}

canvas.addEventListener("touchmove",e=>{
  if(!gameRunning) return; // ✅ prevents movement during quiz

  e.preventDefault();
  const rect=canvas.getBoundingClientRect();
  movePaddle(e.touches[0].clientX-rect.left);
},{passive:false});

canvas.addEventListener("touchmove",e=>{
  e.preventDefault();
  const rect=canvas.getBoundingClientRect();
  movePaddle(e.touches[0].clientX-rect.left);
},{passive:false});

/* START GAME */
function startGame(){
  document.querySelectorAll(".screen").forEach(s=>s.classList.add("hidden"));
  document.getElementById("gameScreen").classList.remove("hidden");

  resizeCanvas();

  player.x=canvas.width/2-player.width/2;
  player.y=canvas.height-80;

  ai.x=canvas.width/2-ai.width/2;
  ai.y=60;

  ball.x=canvas.width/2;
  ball.y=canvas.height/2;
  ball.vx=3*(Math.random()>0.5?1:-1);
  ball.vy=3;

  score=0;
  wrongAnswers=0;
  correctStreak=0;
  updateScore();

  gameRunning=true;
  gameLoop();
}

function updateScore(){
  document.getElementById("score").innerText="Score: "+score;
}

/* GAME LOOP */
function update(){
  if(!gameRunning) return;

  if(keys["ArrowLeft"]) player.x-=8;
  if(keys["ArrowRight"]) player.x+=8;

  player.x=Math.max(0, Math.min(canvas.width-player.width, player.x));

  ai.x += (ball.x - (ai.x + ai.width/2)) * 0.05; // AI

  ball.x+=ball.vx;
  ball.y+=ball.vy;

  if(ball.x<0||ball.x>canvas.width) ball.vx*=-1;

  // PLAYER HIT
  if(ball.y+ball.radius>player.y &&
     ball.x>player.x &&
     ball.x<player.x+player.width){
    ball.vy=-Math.abs(ball.vy);
    score++;
    updateScore();
    showQuestion();
  }

  // AI HIT
  if(ball.y-ball.radius<ai.y+ai.height &&
     ball.x>ai.x &&
     ball.x<ai.x+ai.width){
    ball.vy=Math.abs(ball.vy);
  }

  if(ball.y>canvas.height) endGame(false);
}

function draw(){
  ctx.fillStyle="#1e6ed6";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // CENTER LINE
  ctx.strokeStyle="white";
  ctx.lineWidth=4;
  ctx.beginPath();
  ctx.moveTo(0,canvas.height/2);
  ctx.lineTo(canvas.width,canvas.height/2);
  ctx.stroke();

  // PADDLES
  ctx.fillStyle="yellow";
  ctx.fillRect(player.x,player.y,player.width,player.height);
  ctx.fillRect(ai.x,ai.y,ai.width,ai.height);

  // BALL
  ctx.fillStyle="white";
  ctx.beginPath();
  ctx.arc(ball.x,ball.y,ball.radius,0,Math.PI*2);
  ctx.fill();
}

function gameLoop(){
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

/* QUIZ POPUP WITH CORRECT/INCORRECT FEEDBACK */
function showQuestion(){
  gameRunning=false;

  let q=questions[Math.floor(Math.random()*questions.length)];
  document.getElementById("quizQuestion").innerText=q.q;

  let answers=document.getElementById("quizAnswers");
  answers.innerHTML="";
  let result = document.getElementById("quizResult");
  result.innerText="";
  document.getElementById("quizContinue").classList.add("hidden");

  q.a.forEach((ans,i)=>{
    let btn=document.createElement("button");
    btn.innerText=ans;
    btn.className="quizButton";

    btn.onclick=()=>{
      if(i===q.c){
        correctStreak++;
        result.innerText="Correct!";
      } else {
        wrongAnswers++;
        correctStreak=0;
        result.innerText="Incorrect. Correct answer: "+q.a[q.c];
      }
      document.getElementById("quizContinue").classList.remove("hidden");
    }

    answers.appendChild(btn);
  });

  document.getElementById("quizPopup").classList.remove("hidden");
}

function resumeGame(){
  document.getElementById("quizPopup").classList.add("hidden");
  gameRunning=true;
}

function endGame(win){
  gameRunning=false;
  document.querySelectorAll(".screen").forEach(s=>s.classList.add("hidden"));

  if(win){
    document.getElementById("winScreen").classList.remove("hidden");
  } else {
    document.getElementById("gameOverScreen").classList.remove("hidden");
  }
}

function restartGame(){
  startGame();
}