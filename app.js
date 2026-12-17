// =======================================
// DUNLAP EAGLES STATS TRACKER
// =======================================

// ------------------------
// Globals
// ------------------------

let shotMode = "made";

let shots = [];

let actionHistory = [];

const court =
document.getElementById("court");

const courtContainer =
document.getElementById("courtContainer");

// ------------------------
// Court Click
// ------------------------

court.addEventListener(
    "click",
    function(e){

        const rect = court.getBoundingClientRect();

        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        console.log(
            "X:", Math.round(x),
            "Y:", Math.round(y),
            "3PT:", isThreePointer(x, y)
        );

        const made =
            shotMode === "made";

        const isThree =
            isThreePointer(
                x,
                y
            );

        addShot(
            x,
            y,
            made,
            isThree
        );

    }
);

// ------------------------
// Add Shot
// ------------------------

function addShot(
    x,
    y,
    made,
    isThree
){

    const marker =
    document.createElement(
        "div"
    );

    marker.className =
    "shotMarker";

    marker.style.position =
    "absolute";

    marker.style.left =
    (x * court.clientWidth - 6) + "px";

    marker.style.top =
    (y * court.clientHeight - 6) + "px";

    marker.style.width =
    "12px";

    marker.style.height =
    "12px";

    marker.style.borderRadius =
    "50%";

    marker.style.border =
    "1px solid white";

    marker.style.backgroundColor =
    made ? "green" : "red";

    if(isThree){
     marker.style.backgroundColor =
    made ? "blue" : "red";
}
    courtContainer
    .appendChild(
        marker
    );

    shots.push({

        x:x,
        y:y,
        made:made,
        isThree:isThree,

        marker:marker

    });

    actionHistory.push({

        type:"shot"

    });

    console.log(
        shots
    );
    updateDashboard();

}

// ------------------------
// Undo
// ------------------------

function undoLastAction(){

    if(
        actionHistory.length === 0
    ){
        return;
    }

    const action =
    actionHistory.pop();

    if(
        action.type === "shot"
    ){

        const shot =
        shots.pop();

        if(
            shot &&
            shot.marker
        ){

            shot.marker.remove();
            
        }
        updateDashboard();
    }

}

// ------------------------
// Clear Court
// ------------------------

function clearCourt(){

    shots.forEach(
        shot => {

            shot.marker.remove();

        }
    );

    shots = [];

    actionHistory = [];

}

// ------------------------
// Export For Debugging
// ------------------------

function showShots(){

    console.log(
        JSON.stringify(
            shots,
            null,
            2
        )
    );

}

// ------------------------

console.log(
    "Dunlap Eagles Loaded"
);

function setMode(mode){

    shotMode = mode;

    const madeBtn =
    document.getElementById("madeBtn");

    const missBtn =
    document.getElementById("missBtn");

    madeBtn.classList.remove("activeMade");
    missBtn.classList.remove("activeMiss");

    if(mode === "made"){

        madeBtn.classList.add("activeMade");

    }else{

        missBtn.classList.add("activeMiss");

    }

}

let stats = {

    reb:0,
    ast:0,
    stl:0,
    blk:0,
    to:0,
    pf:0,
    ftm:0,
    fta:0,
    ftmiss:0

};

function changeStat(
    stat,
    amount
){

    stats[stat] += amount;

    if(
        stats[stat] < 0
    ){
        stats[stat] = 0;
    }

    updateDashboard();

}

function updateDashboard(){

    const fgm =
    shots.filter(
        s => s.made
    ).length;

    const fga =
    shots.length;

    const threeMade =
    shots.filter(
        s => s.made &&
        s.isThree
    ).length;

    const threeAtt =
    shots.filter(
        s => s.isThree
    ).length;

    const points =

        shots.reduce(
            (total, shot) => {

                if(!shot.made)
                    return total;

                return total +
                (
                    shot.isThree
                    ? 3
                    : 2
                );

            },
            0
        )

        +

        stats.ftm;

    document.getElementById(
        "ptsValue"
    ).innerText =
    points;

    document.getElementById(
        "fgValue"
    ).innerText =
    `${fgm}/${fga}`;

    document.getElementById(
        "threeValue"
    ).innerText =
    `${threeMade}/${threeAtt}`;

    const fta =
    stats.ftm +
    stats.ftmiss;

    document.getElementById(
        "ftValue"
    ).innerText =
    `${stats.ftm}/${fta}`;

    document.getElementById(
        "rebDash"
    ).innerText =
    stats.reb;

    document.getElementById(
        "astDash"
    ).innerText =
    stats.ast;

    document.getElementById(
        "stlDash"
    ).innerText =
    stats.stl;

    document.getElementById(
        "blkDash"
    ).innerText =
    stats.blk;

    document.getElementById(
        "toDash"
    ).innerText =
    stats.to;

    document.getElementById(
        "pfDash"
    ).innerText =
    stats.pf;

}

function hideAllScreens(){

    document.getElementById(
        "mainMenu"
    ).style.display = "none";

    document.getElementById(
        "newGameScreen"
    ).style.display = "none";

    document.getElementById(
        "gameScreen"
    ).style.display = "none";

    document.getElementById(
        "playerStatsScreen"
    ).style.display = "none";

    document.getElementById(
        "careerStatsScreen"
    ).style.display = "none";

    document.getElementById(
        "historyScreen"
     ).style.display = "none";

}

function showNewGame(){

    hideAllScreens();

    document.getElementById(
        "newGameScreen"
    ).style.display = "block";

}

function showPlayerStats(){

    hideAllScreens();

    loadPlayerList();

    document.getElementById(
        "playerStatsScreen"
    ).style.display =
    "block";

}

function showGameHistory(){

    hideAllScreens();

    loadGameHistory();

    document.getElementById(
        "historyScreen"
    ).style.display =
    "block";

}

function startGame(){

    const player =
    document.getElementById(
        "playerInput"
    ).value;

    const team =
    document.getElementById(
        "teamInput"
    ).value;

    const opponent =
    document.getElementById(
        "opponentInput"
    ).value;

    document.getElementById(
        "gameTitle"
    ).innerText =
    player;

    document.getElementById(
        "gameMatchup"
    ).innerText =
    `${team} vs ${opponent}`;

    hideAllScreens();

    document.getElementById(
        "gameScreen"
    ).style.display =
    "block";

     requestAnimationFrame(resizeStatsPanel);
}

function isThreePointer(x, y){

 let closestPoint = null;
 let closestDistance = Infinity;

 arcPoints.forEach(point => {

  const pointX = point.x / 848;
  const pointY = point.y / 378;

  const diff = Math.abs(pointX - x);

  if(diff < closestDistance){
   closestDistance = diff;
   closestPoint = {
    x: pointX,
    y: pointY
   };
  }

 });

 return y > closestPoint.y;
}

const arcPoints = [
    {x:93,y:16},
    {x:94,y:74},
    {x:104,y:119},
    {x:117,y:159},
    {x:135,y:188},
    {x:154,y:217},
    {x:174,y:241},
    {x:201,y:267},
    {x:232,y:293},
    {x:270,y:318},
    {x:312,y:339},
    {x:348,y:356},
    {x:393,y:369},
    {x:439,y:377},
    {x:480,y:378},
    {x:519,y:372},
    {x:559,y:367},
    {x:595,y:356},
    {x:634,y:336},
    {x:676,y:316},
    {x:711,y:292},
    {x:744,y:264},
    {x:776,y:231},
    {x:804,y:199},
    {x:821,y:161},
    {x:839,y:116},
    {x:846,y:75},
    {x:848,y:14}
];

function endGame(){

    const confirmEnd =
        confirm(
            "End game and save statistics?"
        );

    if(!confirmEnd){
        return;
    }

    const games =
        JSON.parse(
            localStorage.getItem(
                "savedGames"
            )
        ) || [];

    const game = {

        date:
            new Date()
            .toLocaleDateString(),

        player:
            document.getElementById(
                "gameTitle"
            ).innerText,

        matchup:
            document.getElementById(
                "gameMatchup"
            ).innerText,

        stats: {...stats},

        shots:
            shots.map(
                shot => ({
                    x: shot.x,
                    y: shot.y,
                    made: shot.made,
                    isThree: shot.isThree
                })
            )

    };

    games.push(game);

    localStorage.setItem(
        "savedGames",
        JSON.stringify(games)
    );

    resetCurrentGame();

    hideAllScreens();

    document.getElementById(
        "mainMenu"
    ).style.display = "block";

}

function resetCurrentGame(){

    clearCourt();

    stats = {

        reb:0,
        ast:0,
        stl:0,
        blk:0,
        to:0,
        pf:0,
        ftm:0,
        fta:0,
        ftmiss:0

    };

    shots = [];

    updateDashboard();

}

function loadPlayerStats(){

    const games =
        JSON.parse(
            localStorage.getItem(
                "savedGames"
            )
        ) || [];

    let totalPts = 0;
    let totalReb = 0;
    let totalAst = 0;
    let totalStl = 0;
    let totalBlk = 0;

    games.forEach(game => {

        totalReb += game.stats.reb;
        totalAst += game.stats.ast;
        totalStl += game.stats.stl;
        totalBlk += game.stats.blk;

        let gamePts = 0;

        game.shots.forEach(shot => {

            if(shot.made){

                gamePts +=
                    shot.isThree
                    ? 3
                    : 2;

            }

        });

        gamePts += game.stats.ftm;

        totalPts += gamePts;

    });

    document.getElementById(
        "careerGames"
    ).innerText =
    games.length;

    document.getElementById(
        "careerPts"
    ).innerText =
    totalPts;

    document.getElementById(
        "careerReb"
    ).innerText =
    totalReb;

    document.getElementById(
        "careerAst"
    ).innerText =
    totalAst;

    document.getElementById(
        "careerStl"
    ).innerText =
    totalStl;

    document.getElementById(
        "careerBlk"
    ).innerText =
    totalBlk;

}

function showMainMenu(){

    hideAllScreens();

    document.getElementById(
        "mainMenu"
    ).style.display =
    "block";

}

function loadPlayerList(){

    const games =
        JSON.parse(
            localStorage.getItem(
                "savedGames"
            )
        ) || [];

    const playerNames =
        [...new Set(
            games.map(
                game => game.player
            )
        )];

    const container =
        document.getElementById(
            "playerList"
        );

    container.innerHTML = "";

    playerNames.forEach(player => {

        container.innerHTML += `
            <button
                class="menuButton"
                onclick="showCareerStats('${player}')">
                ${player}
            </button>
        `;

    });

}

function showCareerStats(player){

    const games =
        JSON.parse(
            localStorage.getItem(
                "savedGames"
            )
        ) || [];

    const playerGames =
        games.filter(
            game => game.player === player
        );

    const totalGames =
        playerGames.length;

    let totalPts = 0;

    let reb = 0;
    let ast = 0;
    let stl = 0;
    let blk = 0;
    let to = 0;
    let pf = 0;

    let fgm = 0;
    let fga = 0;

    let threeMade = 0;
    let threeAtt = 0;

    let ftm = 0;
    let fta = 0;

    playerGames.forEach(game => {

        reb += game.stats.reb;
        ast += game.stats.ast;
        stl += game.stats.stl;
        blk += game.stats.blk;
        to += game.stats.to;
        pf += game.stats.pf;

        ftm += game.stats.ftm;
        fta +=
            game.stats.ftm +
            game.stats.ftmiss;

        game.shots.forEach(shot => {

            fga++;

            if(shot.made){

                fgm++;

                totalPts +=
                    shot.isThree
                    ? 3
                    : 2;

            }

            if(shot.isThree){

                threeAtt++;

                if(shot.made){

                    threeMade++;

                }

            }

        });

    });

    totalPts += ftm;

    const fgPct =
        fga
        ? ((fgm / fga) * 100).toFixed(1)
        : 0;

    const threePct =
        threeAtt
        ? ((threeMade / threeAtt) * 100).toFixed(1)
        : 0;

    const ftPct =
        fta
        ? ((ftm / fta) * 100).toFixed(1)
        : 0;

    document.getElementById(
        "careerPlayerName"
    ).innerText =
    player;

    document.getElementById(
        "careerStatsContent"
    ).innerHTML = `

        <h2>Games Played: ${totalGames}</h2>

        <h3>Shooting</h3>

        <p>FG: ${fgm}/${fga} (${fgPct}%)</p>

        <p>3PT: ${threeMade}/${threeAtt} (${threePct}%)</p>

        <p>FT: ${ftm}/${fta} (${ftPct}%)</p>

        <h3>Scoring</h3>

        <p>PTS: ${totalPts}</p>

        <p>PPG: ${
            totalGames
            ? (totalPts / totalGames).toFixed(1)
            : 0
        }</p>

        <h3>Other Stats</h3>

        <p>REB: ${reb} (${(reb/totalGames||0).toFixed(1)})</p>

        <p>AST: ${ast} (${(ast/totalGames||0).toFixed(1)})</p>

        <p>STL: ${stl} (${(stl/totalGames||0).toFixed(1)})</p>

        <p>BLK: ${blk} (${(blk/totalGames||0).toFixed(1)})</p>

        <p>TO: ${to} (${(to/totalGames||0).toFixed(1)})</p>

        <p>PF: ${pf} (${(pf/totalGames||0).toFixed(1)})</p>

    `;

    hideAllScreens();

    document.getElementById(
        "careerStatsScreen"
    ).style.display =
    "block";

}

function loadGameHistory(){

    const games =
        JSON.parse(
            localStorage.getItem(
                "savedGames"
            )
        ) || [];

    const tbody =
        document.getElementById(
            "historyBody"
        );

    tbody.innerHTML = "";

    games.forEach(game => {

        let pts = 0;

        let fgm = 0;
        let fga = 0;

        let threeMade = 0;
        let threeAtt = 0;

        game.shots.forEach(shot => {

            fga++;

            if(shot.made){

                fgm++;

                pts +=
                    shot.isThree
                    ? 3
                    : 2;

            }

            if(shot.isThree){

                threeAtt++;

                if(shot.made){

                    threeMade++;

                }

            }

        });

        pts += game.stats.ftm;

        const ftAtt =
            game.stats.ftm +
            game.stats.ftmiss;

        tbody.innerHTML += `

            <tr>

                <td>${game.date}</td>

                <td>${game.player}</td>

                <td>${game.matchup}</td>

                <td>${pts}</td>

                <td>${game.stats.reb}</td>

                <td>${game.stats.ast}</td>

                <td>${game.stats.stl}</td>

                <td>${game.stats.blk}</td>

                <td>${game.stats.to}</td>

                <td>${game.stats.pf}</td>

                <td>${fgm}/${fga}</td>

                <td>${threeMade}/${threeAtt}</td>

                <td>${game.stats.ftm}/${ftAtt}</td>

            </tr>

        `;

    });

}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}

console.log(
  "click",
  x,
  y,
  "closest",
  closestPoint.x,
  closestPoint.y
);

function resizeStatsPanel() {
    const panel = document.getElementById("statsPanel");

    if (!panel || panel.offsetParent === null) return;

    const top = panel.getBoundingClientRect().top;

    const remaining = window.innerHeight - top - 8;

    panel.style.height = Math.max(120, remaining) + "px";
}
