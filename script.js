// 1. 顶部渐变进度条
window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const st = h.scrollTop || document.body.scrollTop;
    const sh = h.scrollHeight || document.body.scrollHeight;
    const percent = (st / (sh - h.clientHeight)) * 100;
    const line = document.getElementById('scrollLine');
    if (line) line.style.width = percent + '%';
});

// 2. Scroll Guidance 渐隐
const scrollGuidance = document.getElementById('scrollGuidance');
window.addEventListener('scroll', () => {
    if (!scrollGuidance) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    if (scrollTop > 160) {
        scrollGuidance.style.opacity = '0';
        scrollGuidance.style.transform = 'translate(-50%, -25px)';
    } else {
        const ratio = 1 - (scrollTop / 160);
        scrollGuidance.style.opacity = ratio;
        scrollGuidance.style.transform = `translate(-50%, -${(scrollTop / 160) * 25}px)`;
    }
});

// 3. IntersectionObserver 涌入触发
const options = { threshold: 0.12, rootMargin: "0px 0px -8% 0px" };
const globalObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('active');
    });
}, options);
document.querySelectorAll('.question, .reveal, .convo-card, .node-block').forEach(el => {
    globalObserver.observe(el);
});

// 4. 暗黑模式切换
const endSec = document.getElementById('s6');
if (endSec) {
    const darkObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                document.body.classList.add('dark-mode');
            } else {
                if (window.scrollY < endSec.offsetTop) {
                    document.body.classList.remove('dark-mode');
                }
            }
        });
    }, { threshold: 0.08 });
    darkObserver.observe(endSec);
}

// 5. 蚂蚁算法
const ants = document.querySelectorAll('.ant');
ants.forEach(ant => {
    let posX = parseFloat(ant.style.left);
    let posY = parseFloat(ant.style.top);
    let angle = parseFloat(ant.dataset.angle) || 0;

    setInterval(() => {
        angle += (Math.random() - 0.5) * 25;
        const rad = angle * Math.PI / 180;
        posX += Math.cos(rad) * 0.12;
        posY += Math.sin(rad) * 0.12;
        if (posX < 3 || posX > 97) angle += 180;
        if (posY < 3 || posY > 97) angle += 180;
        ant.style.left = posX + '%';
        ant.style.top = posY + '%';
        ant.style.transform = `rotate(${angle}deg)`;
    }, 110);

    document.addEventListener('mousemove', (e) => {
        const rect = ant.getBoundingClientRect();
        const antX = rect.left + rect.width / 2;
        const antY = rect.top + rect.height / 2;
        const diffX = antX - e.clientX;
        const diffY = antY - e.clientY;
        const distance = Math.hypot(diffX, diffY);
        if (distance < 55) {
            angle = Math.atan2(diffY, diffX) * 180 / Math.PI + (Math.random() - 0.5) * 35;
            const rad = angle * Math.PI / 180;
            posX += Math.cos(rad) * 4.5;
            posY += Math.sin(rad) * 4.5;
            ant.style.left = posX + '%';
            ant.style.top = posY + '%';
            ant.style.transform = `rotate(${angle}deg) scale(1.25)`;
            ant.style.opacity = '1';
            setTimeout(() => {
                ant.style.transform = `rotate(${angle}deg) scale(1)`;
                ant.style.opacity = '1';
            }, 250);
        }
    });
});

// 6. Timeline 节点定位
const nodes = document.querySelectorAll('.t-node');
const stage = document.querySelector('.timeline-stage');

function positionNodes() {
    if (!stage) return;
    nodes.forEach(node => {
        const x = parseFloat(node.dataset.x);
        const y = parseFloat(node.dataset.y);
        node.style.left = x + '%';
        node.style.top = y + '%';
    });
}
positionNodes();

// 7. SVG 连线
function drawLines() {
    const svg = document.getElementById('timelineSVG');
    if (!svg || !stage) return;
    svg.innerHTML = '';
    const stageRect = stage.getBoundingClientRect();
    const order = ['node-origin','node-extraction','node-mutation','node-judgment','node-collapse','node-afterlife'];
    const points = order.map(id => {
        const el = document.getElementById(id);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return {
            x: r.left - stageRect.left + r.width / 2,
            y: r.top - stageRect.top + r.height / 2
        };
    }).filter(Boolean);

    for (let i = 0; i < points.length - 1; i++) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', points[i].x);
        line.setAttribute('y1', points[i].y);
        line.setAttribute('x2', points[i+1].x);
        line.setAttribute('y2', points[i+1].y);
        line.setAttribute('stroke', '#333');
        line.setAttribute('stroke-width', '1');
        svg.appendChild(line);
    }
}

// 8. 实时重绘线（风筝效果）
function animateLines() {
    drawLines();
    requestAnimationFrame(animateLines);
}
animateLines();

// 9. 节点滚动显示
const nodeObserver2 = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            const order = ['node-origin','node-extraction','node-mutation','node-judgment','node-collapse','node-afterlife'];
            order.forEach((id, i) => {
                setTimeout(() => {
                    const el = document.getElementById(id);
                    if (el) el.classList.add('visible');
                }, i * 400);
            });
            nodeObserver2.unobserve(e.target);
        }
    });
}, { threshold: 0.2 });
if (stage) nodeObserver2.observe(stage);
window.addEventListener('resize', () => { positionNodes(); drawLines(); });

// 10. 气泡冒出
const s3 = document.getElementById('s3');
const bubbleContainer = document.getElementById('bubbleContainer');
let bubblesStarted = false;

const bubbleObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting && !bubblesStarted) {
            bubblesStarted = true;
            for (let i = 0; i < 12; i++) {
                setTimeout(() => {
                    if (!bubbleContainer) return;
                    const img = document.createElement('img');
                    img.src = 'hateyou.png';
                    img.className = 'hate-bubble';
                    img.style.left = Math.random() * 80 + '%';
                    img.style.top = Math.random() * 80 + '%';
                    img.style.width = (150 + Math.random() * 150) + 'px';
                    img.style.animationDelay = '0s';
                    img.style.transform = `rotate(${(Math.random()-0.5)*30}deg)`;
                    bubbleContainer.appendChild(img);
                }, i * 200);
            }
        }
    });
}, { threshold: 0.3 });
if (s3) bubbleObserver.observe(s3);