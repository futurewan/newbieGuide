const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static('.'));

/**
 * 实时同步服务：
 * 接收浏览器传回的最新坐标，并利用正则精确替换磁盘上 HTML 源码中的 style。
 */
app.post('/save-config', (req, res) => {
    try {
        const targetFile = req.headers['x-target-file'] || 'vin_guide.html';
        const filePath = path.join(process.cwd(), targetFile);
        
        if (!fs.existsSync(filePath)) {
            return res.status(404).send({ status: 'error' });
        }

        let content = fs.readFileSync(filePath, 'utf8');
        const steps = req.body; // 此时 body 是一个包含多个步骤对象的数组

        // 1. 生成 HTML 锚点区块
        const anchorHtml = steps.map((s, i) => {
            return `        <div id="${s.id}" class="guide-anchor" data-step="${i+1}" data-title="${s.title || ''}" data-desc="${s.desc || ''}" style="top: ${s.top}; left: ${s.left}; width: ${s.width}; height: ${s.height};">\n            <div class="delete-step" onclick="removeStep(event, this)">×</div>\n            <div class="resize-handle"></div>\n        </div>`;
        }).join('\n');

        // 2. 生成 Ant Design Tour 配置区块
        const stepsConfig = steps.map((s, i) => {
            return `                { target: () => document.querySelector('#${s.id}'), title: '${s.title || (i+1 + ". 新步骤")}', description: '${s.desc || "请点击此处。"}', placement: '${s.side || 'right'}' }`;
        }).join(',\n');

        // 执行正则替换 (HTML 区块)
        const htmlRegex = /<!-- ANCHORS_START -->([\s\S]*?)<!-- ANCHORS_END -->/;
        content = content.replace(htmlRegex, `<!-- ANCHORS_START -->\n${anchorHtml}\n        <!-- ANCHORS_END -->`);

        // 执行正则替换 (JS 配置区块)
        const jsRegex = /\/\/ STEPS_START([\s\S]*?)\/\/ STEPS_END/;
        content = content.replace(jsRegex, `// STEPS_START\n${stepsConfig}\n            // STEPS_END`);

        fs.writeFileSync(filePath, content);
        console.log(`✅ 代码同步成功：${targetFile} 已更新（共 ${steps.length} 个步骤）。`);
        res.send({ status: 'success' });
    } catch (err) {
        console.error('❌ 同步失败：', err);
        res.status(500).send({ status: 'error' });
    }
});

app.listen(3000, () => {
    console.log('\n------------------------------------------------');
    console.log('🚀  新手指引本地同步服务器已启动');
    console.log('👉  请在浏览器访问: http://localhost:3000/vin_guide.html');
    console.log('💡  说明：开启编辑模式(E)微调后，点击左下角[同步]确认');
    console.log('------------------------------------------------\n');
});
