// 7. Images
async function loadImages() {
    const gallery = document.getElementById('images-gallery');
    if (!gallery) return;
    const summary = document.getElementById('image-gallery-summary');
    const imageSkeleton = `
    <div class="animate-pulse glass-card h-32 rounded-xl"></div>
    `;
    if (!gallery.innerHTML.trim() || gallery.innerHTML.includes('animate-pulse')) {
        gallery.innerHTML = imageSkeleton.repeat(6);
    }

    try {
        const res = await fetch(`${API_BASE}/cache/images?limit=200&offset=0`);
        if (!res.ok) throw new Error("Image request failed");
        const data = await res.json();
        const images = data.images || [];

        summary.textContent = images.length ? `显示 ${images.length} 张缓存图片` : '暂无缓存图片';
        if (images.length === 0) {
            gallery.innerHTML = '<div class="media-empty"><i class="fa-regular fa-images" aria-hidden="true"></i><p>服务端目前没有缓存图片。</p></div>';
            return;
        }

        gallery.innerHTML = images.map(img => `
            <article class="media-card">
                <img src="/cache/${encodeURIComponent(img.name)}" alt="" loading="lazy">
                <div class="media-info">
                    <p class="truncate" title="${escapeHtml(img.name).replaceAll('"', '&quot;')}">${escapeHtml(img.name)}</p>
                    <div class="media-meta">
                        <span>${formatBytes(img.size)}</span>
                        <time>${new Date(img.mtimeMs).toLocaleDateString()}</time>
                    </div>
                    <div class="media-actions">
                        <a href="/cache/${encodeURIComponent(img.name)}" target="_blank" rel="noreferrer noopener">查看原图</a>
                        <button type="button" class="icon-button" aria-label="删除缓存图片" data-delete-image>
                            <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
                        </button>
                    </div>
                </div>
            </article>
        `).join('');
        gallery.querySelectorAll('[data-delete-image]').forEach((button, index) => {
            button.onclick = () => deleteImage(images[index].name);
        });
    } catch (e) {
        console.error(e);
        summary.textContent = '缓存图片加载失败，请刷新重试';
        if (gallery.querySelector('.animate-pulse')) gallery.replaceChildren();
    }
}

window.deleteImage = async function (name) {
    if (!confirm('删除这张图片?')) return;
    await fetch(`${API_BASE}/cache/images/${encodeURIComponent(name)}`, { method: 'DELETE' });
    loadImages();
    showToast('图片已删除');
}
