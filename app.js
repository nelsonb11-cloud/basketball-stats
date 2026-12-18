// =======================================
// DUNLAP EAGLES STATS TRACKER
// =======================================

// ------------------------
// Globals
// ------------------------

let shotMode = "made";

let shots = [];

let actionHistory = [];

let selectedPlayer = "";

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

        const point = getCourtPoint(e.clientX, e.clientY, rect);
        const x = point.x;
        const y = point.y;
        const isThree = isThreePointer(x, y);

        console.log(
            "X:", Math.round(x),
            "Y:", Math.round(y),
            "3PT:", isThree
        );

        const made =
            shotMode === "made";

        addShot(
            x,
            y,
            made,
            isThree
        );

    }
);

function getCourtPoint(clientX, clientY, rect) {
    return {
        x: (clientX - rect.left) / rect.width,
        y: (clientY - rect.top) / rect.height
    };
}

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
        isShotThreePointer(s)
    ).length;

    const threeAtt =
    shots.filter(
        isShotThreePointer
    ).length;

    const points =

        shots.reduce(
            (total, shot) => {

                if(!shot.made)
                    return total;

                return total +
                (
                    isShotThreePointer(shot)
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
        "playerOptionsScreen"
    ).style.display = "none";

    document.getElementById(
        "careerStatsScreen"
    ).style.display = "none";

    document.getElementById(
        "historyScreen"
     ).style.display = "none";

    document.getElementById(
        "shotHeatMapScreen"
    ).style.display = "none";

}

function getSavedGames(){
    return JSON.parse(
        localStorage.getItem("savedGames") || "[]"
    ) || [];
}

function setDataTransferStatus(message, isError = false){
    const status = document.getElementById("savedDataStatus");
    status.textContent = message;
    status.className = isError
        ? "dataTransferStatus error"
        : "dataTransferStatus";
}

function isValidBackupGame(game){
    const statKeys = [
        "reb", "ast", "stl", "blk", "to", "pf", "ftm", "fta", "ftmiss"
    ];

    if(
        !game ||
        typeof game !== "object" ||
        Array.isArray(game) ||
        typeof game.date !== "string" ||
        typeof game.player !== "string" ||
        typeof game.matchup !== "string" ||
        !game.stats ||
        typeof game.stats !== "object" ||
        Array.isArray(game.stats) ||
        !Array.isArray(game.shots)
    ){
        return false;
    }

    if(!statKeys.every(key => (
        Number.isFinite(game.stats[key]) && game.stats[key] >= 0
    ))){
        return false;
    }

    return game.shots.every(shot => (
        shot &&
        typeof shot === "object" &&
        !Array.isArray(shot) &&
        Number.isFinite(shot.x) &&
        shot.x >= 0 &&
        shot.x <= 1 &&
        Number.isFinite(shot.y) &&
        shot.y >= 0 &&
        shot.y <= 1 &&
        typeof shot.made === "boolean" &&
        (shot.isThree === undefined || typeof shot.isThree === "boolean")
    ));
}

function exportSavedData(){
    try{
        const games = getSavedGames();

        if(!Array.isArray(games)){
            throw new Error("Saved game data is not a valid list.");
        }

        if(games.length === 0){
            setDataTransferStatus("There are no saved games to export.");
            return;
        }

        const backup = {
            app: "SwishStats",
            version: 1,
            exportedAt: new Date().toISOString(),
            savedGames: games
        };
        const blob = new Blob(
            [JSON.stringify(backup, null, 2)],
            {type: "application/json"}
        );
        const downloadUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = `SwishStats-backup-${new Date().toISOString().slice(0, 10)}.json`;
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);

        setDataTransferStatus(
            `Exported ${games.length} saved game${games.length === 1 ? "" : "s"}.`
        );
    }catch(error){
        setDataTransferStatus(`Export failed: ${error.message}`, true);
    }
}

async function importSavedData(event){
    const input = event.currentTarget;
    const file = input.files && input.files[0];

    if(!file){
        return;
    }

    try{
        const backup = JSON.parse(await file.text());

        if(
            !backup ||
            backup.app !== "SwishStats" ||
            backup.version !== 1
        ){
            throw new Error("This is not a compatible SwishStats backup.");
        }

        if(
            !Array.isArray(backup.savedGames) ||
            !backup.savedGames.every(isValidBackupGame)
        ){
            throw new Error("The backup contains invalid saved game data.");
        }

        if(backup.savedGames.length === 0){
            setDataTransferStatus("This backup contains no saved games.");
            return;
        }

        if(!confirm(
            `Import ${backup.savedGames.length} saved game` +
            `${backup.savedGames.length === 1 ? "" : "s"}? Existing games ` +
            "will be kept and duplicates skipped."
        )){
            setDataTransferStatus("Import canceled.");
            return;
        }

        const currentGames = getSavedGames();

        if(!Array.isArray(currentGames)){
            throw new Error("Current saved game data is not a valid list.");
        }

        const signatures = new Map();

        currentGames.forEach(game => {
            const signature = JSON.stringify(game);
            signatures.set(
                signature,
                (signatures.get(signature) || 0) + 1
            );
        });
        const newGames = [];

        backup.savedGames.forEach(game => {
            const signature = JSON.stringify(game);
            const currentCount = signatures.get(signature) || 0;

            if(currentCount > 0){
                signatures.set(signature, currentCount - 1);
                return;
            }

            newGames.push(game);
        });

        if(newGames.length > 0){
            localStorage.setItem(
                "savedGames",
                JSON.stringify(currentGames.concat(newGames))
            );
            loadPlayerList();
        }

        const duplicateCount = backup.savedGames.length - newGames.length;
        setDataTransferStatus(
            newGames.length === 0
                ? `No new games imported; ${duplicateCount} duplicate ` +
                    `game${duplicateCount === 1 ? " is" : "s are"} already saved.`
                : `Imported ${newGames.length} new game` +
                    `${newGames.length === 1 ? "" : "s"}` +
                    (duplicateCount
                        ? `; skipped ${duplicateCount} duplicate` +
                            `${duplicateCount === 1 ? "" : "s"}.`
                        : ".")
        );
    }catch(error){
        setDataTransferStatus(`Import failed: ${error.message}`, true);
    }finally{
        input.value = "";
    }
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

// Court coordinates are normalized so the shot boundary stays aligned as the image resizes.
const TWO_POINT_AREA_CONTROL_POINTS = [
    {x: 0.099, y: 0.032},
    {x: 0.901, y: 0.032},
    {x: 0.892, y: 0.106},
    {x: 0.892, y: 0.213},
    {x: 0.870, y: 0.319},
    {x: 0.831, y: 0.425},
    {x: 0.804, y: 0.478},
    {x: 0.772, y: 0.531},
    {x: 0.731, y: 0.584},
    {x: 0.677, y: 0.638},
    {x: 0.593, y: 0.691},
    {x: 0.500, y: 0.717},
    {x: 0.407, y: 0.691},
    {x: 0.323, y: 0.638},
    {x: 0.269, y: 0.584},
    {x: 0.228, y: 0.531},
    {x: 0.196, y: 0.478},
    {x: 0.169, y: 0.425},
    {x: 0.130, y: 0.319},
    {x: 0.108, y: 0.213},
    {x: 0.108, y: 0.106}
];

function isPointInPolygon(x, y, polygon) {
    let isInside = false;

    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const current = polygon[i];
        const previous = polygon[j];
        const crossesHorizontalRay =
            (current.y > y) !== (previous.y > y) &&
            x < (previous.x - current.x) * (y - current.y) /
                (previous.y - current.y) + current.x;

        if (crossesHorizontalRay) {
            isInside = !isInside;
        }
    }

    return isInside;
}

function isThreePointer(x, y) {
    return !isPointInPolygon(x, y, TWO_POINT_AREA);
}

function isShotThreePointer(shot) {
    if (Number.isFinite(shot.x) && Number.isFinite(shot.y)) {
        return isThreePointer(shot.x, shot.y);
    }

    return Boolean(shot.isThree);
}

const COURT_IMAGE_WIDTH = 1672;
const COURT_IMAGE_HEIGHT = 941;
const BASKET_POINT = {x: 0.5, y: 0.122};
const REGION_BOUNDARY_TRANSITION_Y = 116 / COURT_IMAGE_HEIGHT;
const COURT_BOUNDS = {
    left: 32 / COURT_IMAGE_WIDTH,
    right: 1640 / COURT_IMAGE_WIDTH,
    top: 28 / COURT_IMAGE_HEIGHT,
    bottom: 911 / COURT_IMAGE_HEIGHT
};
const THREE_POINT_CURVE_CONTROL_POINTS = TWO_POINT_AREA_CONTROL_POINTS
    .slice(1)
    .concat(TWO_POINT_AREA_CONTROL_POINTS[0])
    .reverse();

function getMonotoneEndpointSlope(
    firstWidth,
    secondWidth,
    firstSlope,
    secondSlope
) {
    let slope = (
        (2 * firstWidth + secondWidth) * firstSlope -
        firstWidth * secondSlope
    ) / (firstWidth + secondWidth);

    if (Math.sign(slope) !== Math.sign(firstSlope)) {
        return 0;
    }

    if (
        Math.sign(firstSlope) !== Math.sign(secondSlope) &&
        Math.abs(slope) > Math.abs(3 * firstSlope)
    ) {
        slope = 3 * firstSlope;
    }

    return slope;
}

// Shape-preserving interpolation smooths the sampled arc without overshooting.
function smoothCourtArc(points, subdivisions) {
    const arcPoints = points.slice(2, -2);
    const widths = [];
    const slopes = [];
    const secants = [];

    for (let i = 1; i < arcPoints.length; i++) {
        const width = arcPoints[i].x - arcPoints[i - 1].x;
        widths.push(width);
        secants.push(
            (arcPoints[i].y - arcPoints[i - 1].y) / width
        );
    }

    slopes[0] = getMonotoneEndpointSlope(
        widths[0],
        widths[1],
        secants[0],
        secants[1]
    );
    slopes[arcPoints.length - 1] = getMonotoneEndpointSlope(
        widths[widths.length - 1],
        widths[widths.length - 2],
        secants[secants.length - 1],
        secants[secants.length - 2]
    );

    for (let i = 1; i < arcPoints.length - 1; i++) {
        const previousSecant = secants[i - 1];
        const nextSecant = secants[i];

        if (
            previousSecant === 0 ||
            nextSecant === 0 ||
            Math.sign(previousSecant) !== Math.sign(nextSecant)
        ) {
            slopes[i] = 0;
            continue;
        }

        const firstWeight = 2 * widths[i] + widths[i - 1];
        const secondWeight = widths[i] + 2 * widths[i - 1];
        slopes[i] = (firstWeight + secondWeight) /
            (firstWeight / previousSecant + secondWeight / nextSecant);
    }

    const smoothedArc = [];

    for (let i = 0; i < arcPoints.length - 1; i++) {
        const start = arcPoints[i];
        const end = arcPoints[i + 1];
        const width = widths[i];

        for (let step = 0; step < subdivisions; step++) {
            const position = step / subdivisions;
            const squared = position * position;
            const cubed = squared * position;
            const y =
                (2 * cubed - 3 * squared + 1) * start.y +
                (cubed - 2 * squared + position) * width * slopes[i] +
                (-2 * cubed + 3 * squared) * end.y +
                (cubed - squared) * width * slopes[i + 1];

            smoothedArc.push({
                x: start.x + width * position,
                y
            });
        }
    }

    smoothedArc.push(arcPoints[arcPoints.length - 1]);

    return points.slice(0, 2).concat(smoothedArc, points.slice(-2));
}

const THREE_POINT_CURVE = smoothCourtArc(
    THREE_POINT_CURVE_CONTROL_POINTS,
    8
);
const REGION_1_OUTER_RATIO = 0.25;
const REGION_2_OUTER_RATIO = 0.625;
const THREE_POINT_ZONE_ARC_FRACTIONS = [2 / 13, 5 / 13, 8 / 13, 11 / 13];

function scaleCurveFromBasket(curve, ratio) {
    return curve.map(point => ({
        x: BASKET_POINT.x + (point.x - BASKET_POINT.x) * ratio,
        y: BASKET_POINT.y + (point.y - BASKET_POINT.y) * ratio
    }));
}

function getHoopLevelCrossing(curve, fromRight) {
    const level = REGION_BOUNDARY_TRANSITION_Y;
    const start = fromRight ? curve.length - 2 : 0;
    const end = fromRight ? -1 : curve.length - 1;
    const step = fromRight ? -1 : 1;

    for (let i = start; i !== end; i += step) {
        const first = curve[i];
        const second = curve[i + 1];
        const crossesLevel = fromRight
            ? first.y >= level && second.y <= level
            : first.y <= level && second.y >= level;

        if (crossesLevel && first.y !== second.y) {
            const position = (level - first.y) / (second.y - first.y);

            return {
                index: i,
                point: {
                    x: first.x + (second.x - first.x) * position,
                    y: level
                }
            };
        }
    }

    throw new Error("Court arc does not cross the hoop centerline.");
}

function getLowerCourtArc(curve) {
    const leftCrossing = getHoopLevelCrossing(curve, false);
    const rightCrossing = getHoopLevelCrossing(curve, true);

    return [
        leftCrossing.point,
        ...curve.slice(leftCrossing.index + 1, rightCrossing.index + 1),
        rightCrossing.point
    ];
}

function extendCurveToBaseline(curve) {
    const arc = getLowerCourtArc(curve);

    return [
        {x: arc[0].x, y: COURT_BOUNDS.top},
        ...arc,
        {x: arc[arc.length - 1].x, y: COURT_BOUNDS.top}
    ];
}

const OUTER_COURT_BOUNDARY = extendCurveToBaseline(THREE_POINT_CURVE);
const TWO_POINT_AREA = [
    OUTER_COURT_BOUNDARY[0],
    OUTER_COURT_BOUNDARY[OUTER_COURT_BOUNDARY.length - 1],
    ...OUTER_COURT_BOUNDARY.slice(1, -1).reverse()
];

function createBandPolygon(outerCurve, innerCurve) {
    const outerBoundary = extendCurveToBaseline(outerCurve);

    if (!innerCurve) {
        return outerBoundary;
    }

    return outerBoundary.concat(extendCurveToBaseline(innerCurve).reverse());
}

function getRayAngle(point) {
    const basketX = BASKET_POINT.x * COURT_IMAGE_WIDTH;
    const basketY = BASKET_POINT.y * COURT_IMAGE_HEIGHT;

    return Math.atan2(
        point.x * COURT_IMAGE_WIDTH - basketX,
        point.y * COURT_IMAGE_HEIGHT - basketY
    ) * 180 / Math.PI;
}

function getArcLengthCutAngles(curve, fractions) {
    const pixelCurve = getLowerCourtArc(curve).map(point => ({
        x: point.x * COURT_IMAGE_WIDTH,
        y: point.y * COURT_IMAGE_HEIGHT
    }));
    const segmentLengths = [];
    let totalLength = 0;

    for (let i = 1; i < pixelCurve.length; i++) {
        const start = pixelCurve[i - 1];
        const end = pixelCurve[i];
        const length = Math.hypot(end.x - start.x, end.y - start.y);
        segmentLengths.push(length);
        totalLength += length;
    }

    return fractions.map(fraction => {
        let remainingLength = totalLength * fraction;

        for (let i = 0; i < segmentLengths.length; i++) {
            const segmentLength = segmentLengths[i];

            if (remainingLength <= segmentLength || i === segmentLengths.length - 1) {
                const start = pixelCurve[i];
                const end = pixelCurve[i + 1];
                const position = segmentLength
                    ? remainingLength / segmentLength
                    : 0;
                const point = {
                    x: start.x + (end.x - start.x) * position,
                    y: start.y + (end.y - start.y) * position
                };

                return getRayAngle({
                    x: point.x / COURT_IMAGE_WIDTH,
                    y: point.y / COURT_IMAGE_HEIGHT
                });
            }

            remainingLength -= segmentLength;
        }

        return getRayAngle(curve[curve.length - 1]);
    });
}

function getRadialLineValue(point, angleDegrees) {
    const angle = angleDegrees * Math.PI / 180;
    const directionX = Math.sin(angle);
    const directionY = Math.cos(angle);
    const offsetX = point.x * COURT_IMAGE_WIDTH -
        BASKET_POINT.x * COURT_IMAGE_WIDTH;
    const offsetY = point.y * COURT_IMAGE_HEIGHT -
        BASKET_POINT.y * COURT_IMAGE_HEIGHT;

    return directionX * offsetY - directionY * offsetX;
}

function clipPolygonByRadialLine(polygon, angleDegrees, keepNegative) {
    if (!polygon.length) {
        return [];
    }

    const isInside = value => keepNegative ? value <= 0 : value >= 0;
    const clipped = [];

    for (let i = 0; i < polygon.length; i++) {
        const current = polygon[i];
        const previous = polygon[(i + polygon.length - 1) % polygon.length];
        const currentValue = getRadialLineValue(current, angleDegrees);
        const previousValue = getRadialLineValue(previous, angleDegrees);
        const currentInside = isInside(currentValue);
        const previousInside = isInside(previousValue);

        if (currentInside !== previousInside) {
            const position = previousValue /
                (previousValue - currentValue);
            clipped.push({
                x: previous.x + (current.x - previous.x) * position,
                y: previous.y + (current.y - previous.y) * position
            });
        }

        if (currentInside) {
            clipped.push(current);
        }
    }

    return clipped;
}

function clipPolygonToRadialSector(polygon, startAngle, endAngle) {
    return clipPolygonByRadialLine(
        clipPolygonByRadialLine(polygon, startAngle, true),
        endAngle,
        false
    );
}

function getPolygonCentroid(polygon) {
    let twiceArea = 0;
    let centerX = 0;
    let centerY = 0;

    for (let i = 0; i < polygon.length; i++) {
        const current = {
            x: polygon[i].x * COURT_IMAGE_WIDTH,
            y: polygon[i].y * COURT_IMAGE_HEIGHT
        };
        const nextPoint = polygon[(i + 1) % polygon.length];
        const next = {
            x: nextPoint.x * COURT_IMAGE_WIDTH,
            y: nextPoint.y * COURT_IMAGE_HEIGHT
        };
        const cross = current.x * next.y - next.x * current.y;

        twiceArea += cross;
        centerX += (current.x + next.x) * cross;
        centerY += (current.y + next.y) * cross;
    }

    if (Math.abs(twiceArea) < 0.000001) {
        return polygon.reduce(
            (center, point) => ({
                x: center.x + point.x / polygon.length,
                y: center.y + point.y / polygon.length
            }),
            {x: 0, y: 0}
        );
    }

    return {
        x: centerX / (3 * twiceArea) / COURT_IMAGE_WIDTH,
        y: centerY / (3 * twiceArea) / COURT_IMAGE_HEIGHT
    };
}

function getHeatMapZones() {
    const region1Curve = scaleCurveFromBasket(
        THREE_POINT_CURVE,
        REGION_1_OUTER_RATIO
    );
    const region2Curve = scaleCurveFromBasket(
        THREE_POINT_CURVE,
        REGION_2_OUTER_RATIO
    );
    const region1Polygon = createBandPolygon(region1Curve);
    const region2Polygon = createBandPolygon(region2Curve, region1Curve);
    const region3Polygon = createBandPolygon(
        THREE_POINT_CURVE,
        region2Curve
    );
    const region4Polygon = OUTER_COURT_BOUNDARY.concat([
        {x: COURT_BOUNDS.right, y: COURT_BOUNDS.top},
        {x: COURT_BOUNDS.right, y: COURT_BOUNDS.bottom},
        {x: COURT_BOUNDS.left, y: COURT_BOUNDS.bottom},
        {x: COURT_BOUNDS.left, y: COURT_BOUNDS.top}
    ]);
    const region3Cuts = getArcLengthCutAngles(
        THREE_POINT_CURVE,
        THREE_POINT_ZONE_ARC_FRACTIONS
    );
    const region2Cuts = getArcLengthCutAngles(region2Curve, [1 / 3, 2 / 3]);
    const regions = [
        {
            id: "region-1",
            label: "Region 1 (under 5 ft)",
            polygon: region1Polygon,
            angles: [-180, 0, 180],
            letters: ["A", "B"]
        },
        {
            id: "region-2",
            label: "Region 2 (5-15 ft)",
            polygon: region2Polygon,
            angles: [
                -180,
                ...region2Cuts,
                180
            ],
            letters: ["A", "B", "C"]
        },
        {
            id: "region-3",
            label: "Region 3 (15 ft to 3PT)",
            polygon: region3Polygon,
            angles: [
                -180,
                ...region3Cuts,
                180
            ],
            letters: ["A", "B", "C", "D", "E"]
        },
        {
            id: "region-4",
            label: "Region 4 (outside 3PT)",
            polygon: region4Polygon,
            angles: [
                -180,
                ...region3Cuts,
                180
            ],
            letters: ["A", "B", "C", "D", "E"]
        }
    ];

    return regions.flatMap(region => region.letters.map((letter, index) => {
        const polygon = clipPolygonToRadialSector(
            region.polygon,
            region.angles[index],
            region.angles[index + 1]
        );

        return {
            id: `${region.id}-${letter}`,
            label: region.label,
            polygon,
            labelPoint: getPolygonCentroid(polygon)
        };
    }));
}

function getHeatMapZoneId(shot, zones = getHeatMapZones()) {
    if (!Number.isFinite(shot.x) || !Number.isFinite(shot.y)) {
        return null;
    }

    const zone = zones.find(candidate => (
        isPointInPolygon(shot.x, shot.y, candidate.polygon)
    ));

    return zone ? zone.id : null;
}

function getPlayerGamesWithIndices() {
    return getSavedGames()
        .map((game, index) => ({game, index}))
        .filter(item => item.game.player === selectedPlayer);
}

function showShotHeatMap() {
    if (!selectedPlayer) {
        showPlayerStats();
        return;
    }

    document.getElementById(
        "heatMapPlayerName"
    ).textContent = `${selectedPlayer} - Shot Heat Map`;

    const select = document.getElementById("heatMapGameSelect");
    select.replaceChildren();

    const careerOption = document.createElement("option");
    careerOption.value = "career";
    careerOption.textContent = "Career (all games)";
    select.appendChild(careerOption);

    getPlayerGamesWithIndices().forEach(({game, index}) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = `${game.date} - ${game.matchup}`;
        select.appendChild(option);
    });

    hideAllScreens();

    document.getElementById(
        "shotHeatMapScreen"
    ).style.display = "block";

    updateShotHeatMap();
}

function createHeatMapSvgElement(name, attributes) {
    const element = document.createElementNS(
        "http://www.w3.org/2000/svg",
        name
    );

    Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
    });

    return element;
}

function updateShotHeatMap() {
    const select = document.getElementById("heatMapGameSelect");
    const playerGames = getPlayerGamesWithIndices();
    const games = select.value === "career"
        ? playerGames
        : playerGames.filter(item => String(item.index) === select.value);
    const shots = games.reduce(
        (allShots, item) => allShots.concat(
            Array.isArray(item.game.shots) ? item.game.shots : []
        ),
        []
    );
    const made = shots.filter(shot => shot.made).length;
    const overallPercentage = shots.length ? made / shots.length : null;
    const summaryPercentage = overallPercentage === null
        ? "--"
        : `${(overallPercentage * 100).toFixed(1)}%`;

    document.getElementById(
        "heatMapSummary"
    ).textContent = `Overall: ${made}/${shots.length} shots (${summaryPercentage})`;

    const zones = getHeatMapZones();
    const counts = new Map(
        zones.map(zone => [zone.id, {made: 0, attempts: 0}])
    );

    shots.forEach(shot => {
        const zoneId = getHeatMapZoneId(shot, zones);
        const zoneCount = counts.get(zoneId);

        if (!zoneCount) {
            return;
        }

        zoneCount.attempts++;

        if (shot.made) {
            zoneCount.made++;
        }
    });

    const overlay = document.getElementById("heatMapOverlay");
    overlay.replaceChildren();

    zones.forEach(zone => {
        const zoneCount = counts.get(zone.id);
        const zonePercentage = zoneCount.attempts
            ? zoneCount.made / zoneCount.attempts
            : null;
        let fill = "rgba(110,110,110,.5)";

        if (zonePercentage !== null && overallPercentage !== null) {
            if (zonePercentage > overallPercentage) {
                fill = "rgba(0,170,0,.62)";
            } else if (zonePercentage < overallPercentage) {
                fill = "rgba(212,0,0,.62)";
            }
        }

        const pathData = `M${zone.polygon.map(point => (
            `${point.x * COURT_IMAGE_WIDTH},${point.y * COURT_IMAGE_HEIGHT}`
        )).join("L")}Z`;
        const path = createHeatMapSvgElement("path", {
            class: "heatZone",
            d: pathData,
            fill
        });
        const title = createHeatMapSvgElement("title", {});
        title.textContent = `${zone.label}: ${zoneCount.made}/${zoneCount.attempts}` +
            (zonePercentage === null
                ? ""
                : ` (${(zonePercentage * 100).toFixed(1)}%)`);
        path.appendChild(title);
        overlay.appendChild(path);

        const firstLine = createHeatMapSvgElement("text", {
            class: "heatZoneLabel",
            x: zone.labelPoint.x * COURT_IMAGE_WIDTH,
            y: zone.labelPoint.y * COURT_IMAGE_HEIGHT - 12
        });
        firstLine.textContent =
            `${zoneCount.made}/${zoneCount.attempts}`;
        overlay.appendChild(firstLine);

        const secondLine = createHeatMapSvgElement("text", {
            class: "heatZoneLabel",
            x: zone.labelPoint.x * COURT_IMAGE_WIDTH,
            y: zone.labelPoint.y * COURT_IMAGE_HEIGHT + 44
        });
        secondLine.textContent = zonePercentage === null
            ? "--"
            : `${(zonePercentage * 100).toFixed(0)}%`;
        overlay.appendChild(secondLine);
    });
}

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
                    isThree: isShotThreePointer(shot)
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
                    isShotThreePointer(shot)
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
    selectedPlayer = "";

    document.getElementById(
        "mainMenu"
    ).style.display =
    "block";

}

function loadPlayerList(){

    const games = getSavedGames();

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

    container.replaceChildren();

    if(playerNames.length === 0){
        container.textContent = "No saved games yet.";
        return;
    }

    playerNames.forEach(player => {

        const button = document.createElement("button");
        button.className = "menuButton";
        button.textContent = player;
        button.addEventListener("click", () => showPlayerOptions(player));
        container.appendChild(button);

    });

}

function showPlayerOptions(player){
    selectedPlayer = player || selectedPlayer;

    if(!selectedPlayer){
        showPlayerStats();
        return;
    }

    document.getElementById(
        "selectedPlayerHeading"
    ).textContent = selectedPlayer;

    hideAllScreens();

    document.getElementById(
        "playerOptionsScreen"
    ).style.display = "block";
}

function showPlayerGameHistory(){
    if(!selectedPlayer){
        showPlayerStats();
        return;
    }

    loadGameHistory();
    hideAllScreens();

    document.getElementById(
        "historyScreen"
    ).style.display = "block";
}

function showCareerStats(){
    const player = selectedPlayer;
    const games = getSavedGames();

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
                    isShotThreePointer(shot)
                    ? 3
                    : 2;

            }

            if(isShotThreePointer(shot)){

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
    const perGame = value => (
        totalGames ? (value / totalGames).toFixed(1) : "0.0"
    );

    document.getElementById(
        "careerPlayerName"
    ).innerText =
    player;

    document.getElementById(
        "careerStatsContent"
    ).innerHTML = `
        <div class="careerOverview">
            <div class="careerMetric">
                <span>GAMES</span>
                <strong>${totalGames}</strong>
            </div>
            <div class="careerMetric">
                <span>POINTS</span>
                <strong>${totalPts}</strong>
            </div>
            <div class="careerMetric">
                <span>PPG</span>
                <strong>${perGame(totalPts)}</strong>
            </div>
        </div>

        <section class="careerSection">
            <h2>Shooting</h2>
            <div class="careerStatGrid">
                <div class="careerStat">
                    <span class="careerStatLabel">FG</span>
                    <strong>${fgm}/${fga}</strong>
                    <span class="careerStatMeta">${fgPct}%</span>
                </div>
                <div class="careerStat">
                    <span class="careerStatLabel">3PT</span>
                    <strong>${threeMade}/${threeAtt}</strong>
                    <span class="careerStatMeta">${threePct}%</span>
                </div>
                <div class="careerStat">
                    <span class="careerStatLabel">FT</span>
                    <strong>${ftm}/${fta}</strong>
                    <span class="careerStatMeta">${ftPct}%</span>
                </div>
            </div>
        </section>

        <section class="careerSection">
            <h2>Other Stats</h2>
            <div class="careerStatGrid">
                <div class="careerStat">
                    <span class="careerStatLabel">REB</span>
                    <strong>${reb}</strong>
                    <span class="careerStatMeta">AVG ${perGame(reb)}</span>
                </div>
                <div class="careerStat">
                    <span class="careerStatLabel">AST</span>
                    <strong>${ast}</strong>
                    <span class="careerStatMeta">AVG ${perGame(ast)}</span>
                </div>
                <div class="careerStat">
                    <span class="careerStatLabel">STL</span>
                    <strong>${stl}</strong>
                    <span class="careerStatMeta">AVG ${perGame(stl)}</span>
                </div>
                <div class="careerStat">
                    <span class="careerStatLabel">BLK</span>
                    <strong>${blk}</strong>
                    <span class="careerStatMeta">AVG ${perGame(blk)}</span>
                </div>
                <div class="careerStat">
                    <span class="careerStatLabel">TO</span>
                    <strong>${to}</strong>
                    <span class="careerStatMeta">AVG ${perGame(to)}</span>
                </div>
                <div class="careerStat">
                    <span class="careerStatLabel">PF</span>
                    <strong>${pf}</strong>
                    <span class="careerStatMeta">AVG ${perGame(pf)}</span>
                </div>
            </div>
        </section>
    `;

    hideAllScreens();

    document.getElementById(
        "careerStatsScreen"
    ).style.display =
    "block";

}

function loadGameHistory(){

    const games = getSavedGames().filter(
        game => game.player === selectedPlayer
    );

    document.getElementById(
        "historyTitle"
    ).textContent = `${selectedPlayer} - Game History`;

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
                    isShotThreePointer(shot)
                    ? 3
                    : 2;

            }

            if(isShotThreePointer(shot)){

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

function resizeStatsPanel() {
    const panel = document.getElementById("statsPanel");

    if (!panel || panel.offsetParent === null) return;

    const top = panel.getBoundingClientRect().top;

    const remaining = window.innerHeight - top - 8;

    panel.style.height = Math.max(120, remaining) + "px";
}
