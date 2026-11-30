function confirmMaintenance(title, description, requiresText) {
    const dialog = document.getElementById('maintenance-dialog');
    const field = document.getElementById('maintenance-confirm-text');
    const confirmButton = document.getElementById('maintenance-confirm');
    document.getElementById('maintenance-title').textContent = title;
    document.getElementById('maintenance-description').textContent = description;
    document.getElementById('maintenance-verification').classList.toggle('hidden', !requiresText);
    field.value = '';
    confirmButton.disabled = requiresText;
    field.oninput = () => { confirmButton.disabled = field.value !== 'DELETE'; };
    dialog.returnValue = '';
    dialog.showModal();
    return new Promise(resolve => {
        dialog.addEventListener('close', () => resolve(dialog.returnValue === 'confirm'), { once: true });
    });
}

async function runMaintenance({ title, description, endpoint, success, reset = false }) {
    if (!await confirmMaintenance(title, description, reset)) return;
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, { method: 'POST' });
        if (!response.ok) throw new Error(`Maintenance failed (${response.status})`);
        showToast(success);
        if (reset) {
            setTimeout(() => location.reload(), 1000);
        } else {
            loadStatus();
            if (endpoint === '/cache/clear' && !document.getElementById('view-images').classList.contains('hidden')) {
                loadImages();
            }
        }
    } catch {
        showToast(`${title}失败，请稍后重试`, 'error');
    }
}

function clearCache() {
    return runMaintenance({
        title: '清除图片缓存',
        description: '删除所有服务端缓存图片。客户端可能需要重新下载图片。',
        endpoint: '/cache/clear',
        success: '图片缓存已清除'
    });
}

function clearArticles() {
    return runMaintenance({
        title: '清除文章缓存',
        description: '移除已抓取的文章和历史同步记录。',
        endpoint: '/articles/clear',
        success: '文章缓存已清除'
    });
}

function clearData() {
    return runMaintenance({
        title: '工厂重置',
        description: '此操作会永久清除所有用户、订阅源及历史数据。',
        endpoint: '/data/clear',
        success: '工厂重置完成',
        reset: true
    });
}

async function pruneArticles() {
    const days = document.getElementById('prune-articles-days').value;
    if (!confirm(`确定删除 ${days} 天前的所有文章吗？此操作不可恢复。`)) return;
    try {
        const res = await fetch(`${API_BASE}/maintenance/prune-articles`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ days })
        });
        const data = await res.json();
        if (data.success) showToast(data.message);
        else showToast('清理失败', 'error');
        if (typeof loadStatus === 'function') loadStatus();
    } catch (e) { showToast('请求失败', 'error'); }
}

async function pruneImages() {
    const days = document.getElementById('prune-images-days').value;
    if (!confirm(`确定删除 ${days} 天前的缓存图片吗？`)) return;
    try {
        const res = await fetch(`${API_BASE}/maintenance/prune-images`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ days })
        });
        const data = await res.json();
        if (data.success) showToast(data.message);
        else showToast('清理失败', 'error');
        if (typeof loadStatus === 'function') loadStatus();
    } catch (e) { showToast('请求失败', 'error'); }
}
