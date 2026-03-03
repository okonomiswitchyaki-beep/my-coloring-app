// ★1. ここにファイル名と名前を増やせば、自動でメニューが増えます！
const drawingData = [
    { file: 'unicorn_laugh.svg', name: 'ユニコーン' },
    { file: 'unicorn_sanpo.svg', name: 'おさんぽ' },
    { file: 'usagi.svg', name: 'うさぎ' },
    { file: 'umi.svg', name: 'うみ' },
    { file: 'okashi.svg', name: 'おかし' }
];

const colorData = [
    { code: "#FFFFFF", name: "01 しろ" }, { code: "#F9F100", name: "02 れもんいろ" },
    { code: "#FFD900", name: "03 きいろ" }, { code: "#FFB800", name: "04 やまぶきいろ" },
    { code: "#DA9100", name: "05 おうどいろ" }, { code: "#62B93C", name: "06 きみどり" },
    { code: "#009E52", name: "07 みどり" }, { code: "#007A43", name: "08 ときわいろ" },
    { code: "#00642A", name: "09 まつばいろ" }, { code: "#005552", name: "10 ふかみどり" },
    { code: "#007287", name: "11 なんどいろ" }, { code: "#008899", name: "12 あおみどり" },
    { code: "#00B7EE", name: "13 みずいろ" }, { code: "#0096E1", name: "14 うすあお" },
    { code: "#005CAF", name: "15 あお" }, { code: "#2E4B9E", name: "16 ぐんじょういろ" },
    { code: "#25347B", name: "17 あいいろ" }, { code: "#1C1C7B", name: "18 むらさき" },
    { code: "#5A2483", name: "19 すみれいろ" }, { code: "#6B509D", name: "20 ふじむらさき" },
    { code: "#A5A0D1", name: "21 ふじいろ" }, { code: "#F07399", name: "22 ももいろ" },
    { code: "#B6006B", name: "23 あかむらさき" }, { code: "#E4004F", name: "24 べにいろ" },
    { code: "#E60012", name: "25 あか" }, { code: "#EB6138", name: "26 しゅいろ" },
    { code: "#F29891", name: "27 うすべにいろ" }, { code: "#F39800", name: "28 だいだいいろ" },
    { code: "#FFDAB9", name: "29 うすだいだい" }, { code: "#BA4F30", name: "30 あかちゃいろ" },
    { code: "#7F4F3D", name: "31 ちゃいろ" }, { code: "#594639", name: "32 こげちゃいろ" },
    { code: "#000000", name: "33 くろ" }, { code: "#949597", name: "34 ねずみいろ" },
    { code: "#C0C0C0", name: "35 ぎんいろ" }, { code: "#D9B36A", name: "36 きんいろ" }
];

let selectedColor = "#FFFFFF";
let paintHistory = [];

function initPalette() {
    const palette = document.getElementById('palette');
    const activeDot = document.getElementById('active-dot');
    const colorNameDisplay = document.getElementById('color-name');
    colorData.forEach(item => {
        const dot = document.createElement('div');
        dot.className = 'color-dot';
        dot.style.backgroundColor = item.code;
        dot.onclick = () => {
            selectedColor = item.code;
            activeDot.style.backgroundColor = item.code;
            colorNameDisplay.textContent = item.name;
        };
        palette.appendChild(dot);
    });
}

// ★2. 絵を選ぶボタンを並べる機能
function initImageSelector() {
    const selector = document.getElementById('image-selector');
    drawingData.forEach((item, index) => {
        const btn = document.createElement('div');
        btn.className = 'img-btn' + (index === 0 ? ' active' : '');
        btn.textContent = item.name;
        btn.onclick = () => {
            if (confirm(item.name + ' にかえる？いま塗っているのは消えちゃうよ。')) {
                document.querySelectorAll('.img-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                loadSvg(item.file);
            }
        };
        selector.appendChild(btn);
    });
}

async function loadSvg(fileName) {
    const container = document.getElementById('canvas-container');
    container.style.transform = "scale(1)"; // 絵を変える時はズームをリセット
    paintHistory = []; // 履歴もリセット
    try {
        const response = await fetch(fileName);
        const svgText = await response.text();
        container.innerHTML = svgText;
        const svg = container.querySelector('svg');
        svg.id = 'coloring-svg';
        svg.querySelectorAll('path, circle, rect, polygon, ellipse').forEach(path => {
            path.style.fill = "white";
            path.style.stroke = "#ccc";
            path.style.strokeWidth = "0.5px";
            path.style.pointerEvents = "auto";
        });
    } catch (e) { 
        container.innerHTML = "<p>まだ絵の準備ができていないよ！</p>";
    }
}

function undo() {
    if (paintHistory.length > 0) {
        const last = paintHistory.pop();
        last.element.style.fill = last.oldColor;
    }
}

function resetCanvas() {
    if (confirm('ぜんぶ消す？')) {
        document.querySelectorAll('#coloring-svg path, circle, rect, polygon, ellipse').forEach(p => p.style.fill = 'white');
        paintHistory = [];
    }
}

function saveImage() {
    const svg = document.getElementById('coloring-svg');
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const img = new Image();
    const svgBlob = new Blob([svgData], {type: 'image/svg+xml;charset=utf-8'});
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
        canvas.width = svg.clientWidth * 2;
        canvas.height = svg.clientHeight * 2;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = 'ぬりえ.png';
        a.click();
    };
    img.src = url;
}

window.onload = () => {
    initPalette();
    initImageSelector(); // セレクターを初期化
    loadSvg(drawingData[0].file); // 最初の絵を読み込む

    const container = document.getElementById('canvas-container');
    const wrapper = document.getElementById('canvas-wrapper');
    const zoomScale = 5.0;

    wrapper.addEventListener('pointerdown', (e) => {
        const rect = wrapper.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        container.style.transformOrigin = `${x}% ${y}%`;
        container.style.transform = `scale(${zoomScale})`;
    });

    wrapper.addEventListener('pointermove', (e) => {
        if (container.style.transform.includes("scale")) {
            const rect = wrapper.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            container.style.transformOrigin = `${x}% ${y}%`;
        }
    });

    wrapper.addEventListener('pointerup', (e) => {
        container.style.transform = "scale(1)";
        const target = document.elementFromPoint(e.clientX, e.clientY);
        if (target && target.closest('#coloring-svg')) {
            const el = target;
            paintHistory.push({ element: el, oldColor: el.style.fill });
            el.style.fill = selectedColor;
        }
    });

    wrapper.addEventListener('pointerleave', () => {
        container.style.transform = "scale(1)";
    });
};