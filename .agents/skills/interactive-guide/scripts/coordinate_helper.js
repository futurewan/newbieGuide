/**
 * Coordinate Helper for Interactive Newbie Guide
 * -------------------------------------------
 * 此脚本用于在浏览器控制台辅助获取图片的百分比坐标。
 * 
 * 使用说明：
 * 1. 在浏览器中打开包含目标图片的 index.html
 * 2. 复制并粘贴此代码到控制台并回车。
 * 3. 开启辅助模式：输入 startHelper() 并执行。
 * 4. 之后，双击图片中的任意位置，控制台会输出该位置的百分比坐标。
 */

function startHelper() {
    const container = document.querySelector('.app-container');
    if (!container) return '未找到 .app-container 容器，请检查页面结构。';
    
    console.log('--- 坐标辅助模式已开启 ---');
    console.log('双击图片中的任意位置，即可在下方获取该位置的百分比坐标：');

    container.ondblclick = function(e) {
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const percentX = (x / rect.width * 100).toFixed(2);
        const percentY = (y / rect.height * 100).toFixed(2);
        
        console.log(`\n%c目标点坐标(%)：\ntop: ${percentY}%, left: ${percentX}%`, 'color: #1890ff; font-weight: bold;');
        console.log(`%c配置建议：\n<div id="step-xxx" class="guide-anchor" style="top: ${percentY}%; left: ${percentX}%; width: 5%; height: 5%;"></div>`, 'color: #722ed1;');
        
        // 可视化反馈
        const marker = document.createElement('div');
        marker.style.position = 'absolute';
        marker.style.top = `${percentY}%`;
        marker.style.left = `${percentX}%`;
        marker.style.width = '10px';
        marker.style.height = '10px';
        marker.style.background = 'red';
        marker.style.borderRadius = '50%';
        marker.style.zIndex = '9999';
        marker.style.pointerEvents = 'none';
        container.appendChild(marker);
        
        setTimeout(() => marker.remove(), 2000);
    };
    
    return '辅助模式已就绪，请双击图片获取坐标。';
}
