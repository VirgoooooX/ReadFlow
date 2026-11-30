let statusRequestPending = false;
let lastStatusUpdate = '';

async function loadStatus() {
    if (statusRequestPending || !localStorage.getItem('adminToken')) return;
    const refresh = document.getElementById('status-refresh');
    const status = document.getElementById('header-status');
    const updated = document.getElementById('status-updated');
    statusRequestPending = true;
    refresh.disabled = true;
    try {
        const res = await fetch(`${API_BASE}/status`);
        if (!res.ok) throw new Error(`Status request failed (${res.status})`);
        const data = await res.json();
        document.getElementById('metric-recent').textContent = data.storage?.recentArticleCount ?? '—';
        document.getElementById('metric-feeds').textContent = data.feeds ?? '—';
        document.getElementById('metric-users').textContent = data.users ?? '—';
        document.getElementById('metric-storage').textContent = formatBytes(data.storage?.dbSize);
        document.getElementById('status-uptime').textContent = formatUptime(data.system?.uptime);
        document.getElementById('status-memory').textContent = formatBytes(data.system?.memoryUsage?.rss);
        status.textContent = '服务正常';
        status.parentElement.dataset.state = 'online';
        lastStatusUpdate = new Date().toLocaleTimeString();
        updated.textContent = `${lastStatusUpdate} 更新`;
    } catch (error) {
        status.textContent = '状态获取失败';
        status.parentElement.dataset.state = 'error';
        updated.textContent = lastStatusUpdate ? `上次更新 ${lastStatusUpdate}` : '请重试';
    } finally {
        statusRequestPending = false;
        refresh.disabled = false;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('status-refresh').addEventListener('click', loadStatus);
    setInterval(() => {
        if (!document.hidden && !document.getElementById('view-dashboard').classList.contains('hidden')) loadStatus();
    }, 10000);
});
