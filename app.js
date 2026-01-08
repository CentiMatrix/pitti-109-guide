// Pitti Uomo 109 手绘逛展指南 - 主逻辑 (双语版)

// ===== 多语言配置 =====
const I18N = {
    zh: {
        'subtitle': '手绘逛展指南 · Firenze 2026',
        'brands-count': '30 个品牌',
        'categories-count': '10 个品类',
        'curated': '精选推荐',
        'quick-nav': '快速导航',
        'footer-tip': '逛展愉快，记得带好舒适的鞋子！',
        'pros': '优势',
        'cons': '劣势',
        'price-range': '价格区间 (EUR)',
        'recommended-for': '推荐人群',
        'visit-website': '🔗 访问官网',
        'brands': '个品牌',
        'loading-error': '🔧 数据加载失败，请检查 data/brands.json 文件',
    },
    en: {
        'subtitle': 'Hand-drawn Exhibition Guide · Firenze 2026',
        'brands-count': '30 Brands',
        'categories-count': '10 Categories',
        'curated': 'Curated Picks',
        'quick-nav': 'Quick Navigation',
        'footer-tip': 'Enjoy the show! Remember to wear comfortable shoes.',
        'pros': 'Pros',
        'cons': 'Cons',
        'price-range': 'Price Range (EUR)',
        'recommended-for': 'Recommended For',
        'visit-website': '🔗 Visit Website',
        'brands': 'Brands',
        'loading-error': '🔧 Failed to load data, please check data/brands.json',
    }
};

const CATEGORY_I18N = {
    zh: {
        SUT: '精裁西装', JKT: '单西夹克', OWR: '外套大衣', KNT: '高级针织',
        SHI: '衬衫', TRO: '裤装', DEN: '丹宁', SHO: '鞋履', ACC: '配饰', WTC: '腕表'
    },
    en: {
        SUT: 'Suits', JKT: 'Jackets', OWR: 'Outerwear', KNT: 'Knitwear',
        SHI: 'Shirts', TRO: 'Trousers', DEN: 'Denim', SHO: 'Shoes', ACC: 'Accessories', WTC: 'Watches'
    }
};

let currentLang = 'zh';

// 品类排序
const CATEGORY_ORDER = ['SUT', 'JKT', 'OWR', 'KNT', 'SHI', 'TRO', 'DEN', 'SHO', 'ACC', 'WTC'];
const CATEGORY_ICONS = {
    SUT: '👔', JKT: '🧥', OWR: '🧣', KNT: '🧶', SHI: '👕',
    TRO: '👖', DEN: '👖', SHO: '👞', ACC: '💎', WTC: '⌚'
};

// 存储数据
let brandsData = null;

// 加载数据
async function loadBrandsData() {
    try {
        const response = await fetch('data/brands.json');
        if (!response.ok) throw new Error('数据加载失败');
        return await response.json();
    } catch (error) {
        console.error('加载品牌数据出错:', error);
        return null;
    }
}

// 渲染星级
function renderStars(count) {
    return '⭐'.repeat(count);
}

// 获取文本
function t(key) {
    return I18N[currentLang][key] || key;
}

// 生成品牌卡片 HTML
function createBrandCard(brand) {
    const prosHtml = brand.pros?.length
        ? `<ul class="pros-list">${brand.pros.map(p => `<li>${p.title}</li>`).join('')}</ul>`
        : '';

    const consHtml = brand.cons?.length
        ? `<ul class="cons-list">${brand.cons.map(c => `<li>${c.title}</li>`).join('')}</ul>`
        : '';

    const pricesHtml = brand.prices?.length
        ? brand.prices.map(p => `<div>${p.item}: ${p.range}</div>`).join('')
        : '';

    return `
        <article class="brand-card" onclick="this.classList.toggle('expanded')">
            <div class="brand-header">
                <h3 class="brand-name">${brand.name}</h3>
                <span class="brand-stars">${renderStars(brand.stars)}</span>
            </div>
            <p class="brand-tagline">${brand.tagline || ''}</p>
            <div class="brand-meta">
                ${brand.stand ? `<span class="brand-stand">📍 ${brand.stand}</span>` : ''}
                ${brand.style ? `<span class="brand-style">${brand.style.split(',')[0]}</span>` : ''}
            </div>
            <div class="brand-details">
                ${(prosHtml || consHtml) ? `
                    <div class="detail-section pros-cons">
                        ${prosHtml ? `<div><div class="detail-label">${t('pros')}</div>${prosHtml}</div>` : ''}
                        ${consHtml ? `<div><div class="detail-label">${t('cons')}</div>${consHtml}</div>` : ''}
                    </div>
                ` : ''}
                ${pricesHtml ? `
                    <div class="detail-section">
                        <div class="detail-label">${t('price-range')}</div>
                        <div class="detail-content">${pricesHtml}</div>
                    </div>
                ` : ''}
                ${brand.recommended ? `
                    <div class="detail-section">
                        <div class="detail-label">${t('recommended-for')}</div>
                        <div class="detail-content">${brand.recommended}</div>
                    </div>
                ` : ''}
                ${brand.website ? `
                    <a href="${brand.website}" target="_blank" rel="noopener" class="brand-link">
                        ${t('visit-website')}
                    </a>
                ` : ''}
            </div>
        </article>
    `;
}

// 生成品类区块 HTML
function createCategorySection(categoryCode, categoryData) {
    const { brands } = categoryData;
    const categoryName = CATEGORY_I18N[currentLang][categoryCode];
    const categoryNameEn = CATEGORY_I18N.en[categoryCode];
    const icon = CATEGORY_ICONS[categoryCode];
    const brandsHtml = brands.map(createBrandCard).join('');

    return `
        <section class="category-section" id="cat-${categoryCode}">
            <div class="category-header">
                <div class="category-icon">${icon}</div>
                <h2 class="category-title">${categoryName}${currentLang === 'zh' ? ' · ' + categoryNameEn : ''}</h2>
                <span class="category-count">${brands.length} ${t('brands')}</span>
            </div>
            <div class="brands-grid">
                ${brandsHtml}
            </div>
        </section>
    `;
}

// 生成导航链接
function createNavLinks(categories) {
    return Object.keys(categories)
        .sort((a, b) => CATEGORY_ORDER.indexOf(a) - CATEGORY_ORDER.indexOf(b))
        .map(code => {
            const icon = CATEGORY_ICONS[code];
            const name = CATEGORY_I18N[currentLang][code];
            return `<a href="#cat-${code}" class="nav-link">${icon} ${name}</a>`;
        })
        .join('');
}

// 更新静态 i18n 文本
function updateStaticTexts() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        if (I18N[currentLang][key]) {
            el.textContent = I18N[currentLang][key];
        }
    });
    // 更新 html lang 属性
    document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
}

// 渲染内容
function renderContent() {
    if (!brandsData) return;

    const sortedEntries = Object.entries(brandsData)
        .sort((a, b) => CATEGORY_ORDER.indexOf(a[0]) - CATEGORY_ORDER.indexOf(b[0]));

    // 渲染导航
    document.getElementById('navLinks').innerHTML = createNavLinks(brandsData);

    // 渲染内容
    const contentHtml = sortedEntries
        .map(([code, categoryData]) => createCategorySection(code, categoryData))
        .join('');

    document.getElementById('content').innerHTML = contentHtml;
}

// 切换语言
function switchLanguage(lang) {
    currentLang = lang;

    // 更新按钮状态
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    // 保存偏好
    localStorage.setItem('pitti-guide-lang', lang);

    // 更新界面
    updateStaticTexts();
    renderContent();
}

// 主渲染函数
async function initApp() {
    // 读取语言偏好
    const savedLang = localStorage.getItem('pitti-guide-lang');
    if (savedLang && (savedLang === 'zh' || savedLang === 'en')) {
        currentLang = savedLang;
    }

    // 初始化语言按钮状态
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === currentLang);
        btn.addEventListener('click', () => switchLanguage(btn.dataset.lang));
    });

    brandsData = await loadBrandsData();

    if (!brandsData) {
        document.getElementById('content').innerHTML = `
            <div style="text-align: center; padding: 4rem; color: var(--ink-muted);">
                <p>${t('loading-error')}</p>
            </div>
        `;
        return;
    }

    updateStaticTexts();
    renderContent();

    const totalBrands = Object.values(brandsData).reduce((sum, c) => sum + c.brands.length, 0);
    console.log(`✅ Loaded ${totalBrands} brands, ${Object.keys(brandsData).length} categories`);
}

// 启动
document.addEventListener('DOMContentLoaded', initApp);
