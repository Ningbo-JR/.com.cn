// ============ 产品分类数据加载与渲染 ============
let productCategories = [];

async function loadCategories() {
    try {
        const res = await fetch('data/product.json');
        if (!res.ok) throw new Error('product.json load failed');
        productCategories = await res.json();
        renderCategoryGrids();
        renderAlbum();
    } catch (err) {
        console.error('产品数据加载失败：', err);
        const msg = document.createElement('p');
        msg.style.textAlign = 'center';
        msg.style.color = '#888';
        msg.textContent = '产品数据加载中，请稍后刷新查看。';
        document.getElementById('categoryGrid')?.appendChild(msg);
        document.getElementById('categoryGridHome')?.appendChild(msg.cloneNode(true));
    }
}

// 单个分类卡片
function buildCategoryCard(cat) {
    const card = document.createElement('a');
    card.className = 'product-card';
    card.href = `category.html?cat=${cat.id}`;
    card.style.backgroundImage = `url('${cat.cover}')`;

    const inner = document.createElement('div');
    inner.className = 'product-card-inner';

    const title = document.createElement('h3');
    title.textContent = `${cat.titleCn} / ${cat.titleEn}`;

    const desc = document.createElement('p');
    desc.innerHTML = `${cat.descCn}<br>${cat.descEn}`;

    inner.appendChild(title);
    inner.appendChild(desc);
    card.appendChild(inner);
    return card;
}

// 渲染分类列表（产品中心页 + 首页概览）
function renderCategoryGrids() {
    const fullGrid = document.getElementById('categoryGrid');
    if (fullGrid) {
        productCategories.forEach(cat => fullGrid.appendChild(buildCategoryCard(cat)));
    }
    const homeGrid = document.getElementById('categoryGridHome');
    if (homeGrid) {
        productCategories.slice(0, 3).forEach(cat => homeGrid.appendChild(buildCategoryCard(cat)));
    }
}

// 分类相册页：根据 URL 参数渲染该分类下的产品图片
function renderAlbum() {
    const albumGrid = document.getElementById('albumGrid');
    if (!albumGrid) return;

    const params = new URLSearchParams(location.search);
    const catId = params.get('cat');
    const cat = productCategories.find(c => c.id === catId);

    const titleEl = document.getElementById('albumTitle');
    const descEl = document.getElementById('albumDesc');

    if (!cat) {
        titleEl.textContent = '产品分类 / Category Not Found';
        return;
    }

    document.title = `${cat.titleEn} - Ningbo JR Import & Export Co., Ltd.`;
    titleEl.textContent = `${cat.titleCn} / ${cat.titleEn}`;
    descEl.innerHTML = `${cat.descCn}<br>${cat.descEn}`;

    if (!cat.products || cat.products.length === 0) {
        const empty = document.createElement('p');
        empty.style.textAlign = 'center';
        empty.style.color = '#888';
        empty.textContent = '该分类产品图片即将上架，欢迎联系咨询。';
        albumGrid.appendChild(empty);
        return;
    }

    cat.products.forEach((img, idx) => {
        const item = document.createElement('div');
        item.className = 'album-item';

        const imgEl = document.createElement('img');
        imgEl.src = img;
        imgEl.alt = `${cat.titleEn} ${idx + 1}`;
        imgEl.loading = 'lazy';
        imgEl.addEventListener('click', () => openLightbox(img));

        item.appendChild(imgEl);
        albumGrid.appendChild(item);
    });
}

// 图片点击放大预览
function openLightbox(src) {
    let box = document.getElementById('lightbox');
    if (!box) {
        box = document.createElement('div');
        box.id = 'lightbox';
        box.className = 'lightbox';
        box.addEventListener('click', () => box.classList.remove('show'));
        document.body.appendChild(box);
    }
    box.innerHTML = `<img src="${src}" alt="preview">`;
    box.classList.add('show');
}

loadCategories();

// ============ Banner 轮播（仅首页存在轮播元素时执行） ============
const slides = document.querySelectorAll('.slide');
if (slides.length > 0) {
    let currentSlide = 0;
    const dots = document.querySelectorAll('.dot');
    const total = slides.length;
    let timer;

    function showSlide(index) {
        slides.forEach((slide, i) => {
            slide.classList.remove('active');
            dots[i].classList.remove('active');
        });
        currentSlide = (index + total) % total;
        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
    }
    function changeSlide(n) {
        showSlide(currentSlide + n);
        resetTimer();
    }
    function goToSlide(index) {
        showSlide(index);
        resetTimer();
    }
    function startTimer() {
        timer = setInterval(() => {
            showSlide(currentSlide + 1);
        }, 4000);
    }
    function resetTimer() {
        clearInterval(timer);
        startTimer();
    }
    startTimer();

    document.querySelector('.arrow-left')?.addEventListener('click', () => changeSlide(-1));
    document.querySelector('.arrow-right')?.addEventListener('click', () => changeSlide(1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => goToSlide(i)));
}

// ============ 微信点击提示 ============
function showWechat() {
    alert('微信号 / WeChat: +8617858939345\n请复制号码打开微信添加好友');
}

// ============ 当前导航高亮 ============
const currentPage = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-menu a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === 'category.html' && href === 'products.html')) {
        link.classList.add('active');
    }
});
