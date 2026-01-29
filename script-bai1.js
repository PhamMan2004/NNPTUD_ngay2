// Biến lưu trữ dữ liệu
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let itemsPerPage = 10;

const apiUrl = './db.json';

// Các phần tử DOM
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const limitSelect = document.getElementById('limitSelect');
const resetBtn = document.getElementById('resetBtn');
const productTable = document.getElementById('productTable');
const pagination = document.getElementById('pagination');
const infoText = document.getElementById('infoText');

// Tải sản phẩm từ file JSON
async function loadProducts() {
    try {
        const response = await fetch(apiUrl);
        const data = await response.json();
        allProducts = data.products || [];
        filteredProducts = [...allProducts];
        renderTable();
    } catch (error) {
        console.error('Lỗi khi tải dữ liệu:', error);
        productTable.innerHTML = '<tr><td colspan="7" class="text-center text-danger">Không thể tải danh sách sản phẩm.</td></tr>';
    }
}

// Lọc sản phẩm theo tên
function filterByName() {
    const searchTerm = searchInput.value.toLowerCase();
    filteredProducts = allProducts.filter(product =>
        product.title.toLowerCase().includes(searchTerm)
    );
    currentPage = 1;
    renderTable();
}

// Sắp xếp sản phẩm
function sortProducts() {
    const sortValue = sortSelect.value;
    if (sortValue === 'asc') {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sortValue === 'desc') {
        filteredProducts.sort((a, b) => b.price - a.price);
    } else if (sortValue === 'name-asc') {
        filteredProducts.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
    } else if (sortValue === 'name-desc') {
        filteredProducts.sort((a, b) => b.title.localeCompare(a.title, 'vi'));
    }
    currentPage = 1;
    renderTable();
}

// Đặt lại bộ lọc
function resetFilters() {
    searchInput.value = '';
    sortSelect.value = '';
    limitSelect.value = '10';
    itemsPerPage = 10;
    currentPage = 1;
    filteredProducts = [...allProducts];
    renderTable();
}

// Render bảng
function renderTable() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    const startIdx = (currentPage - 1) * itemsPerPage;
    const endIdx = startIdx + itemsPerPage;
    const pageProducts = filteredProducts.slice(startIdx, endIdx);

    // Render các hàng trong bảng
    productTable.innerHTML = pageProducts.map(product => {
        // Lấy ảnh đầu tiên hoặc dùng ảnh mẫu
        let image = product.images && product.images.length > 0 ? product.images[0] : 'https://placehold.co/600x400?text=No+Image';
        
        return `
        <tr>
            <td><strong>${product.id}</strong></td>
            <td>
                <img src="${image}" alt="${product.title}" class="product-thumbnail" onerror="this.src='https://placehold.co/600x400?text=No+Image';">
            </td>
            <td>${product.title}</td>
            <td><span class="badge bg-info">${product.category?.name || 'N/A'}</span></td>
            <td><strong class="text-danger">$${product.price.toLocaleString()}</strong></td>
            <td>${product.description ? product.description.substring(0, 50) + '...' : 'N/A'}</td>
            <td><small>${new Date(product.creationAt).toLocaleDateString('vi-VN')}</small></td>
            <td>
                <button class="btn btn-sm btn-primary">Mua</button>
            </td>
        </tr>
    `;
    }).join('');

    // Render phân trang
    renderPagination(totalPages);

    // Cập nhật thông tin
    const totalProducts = filteredProducts.length;
    infoText.textContent = `Hiển thị ${startIdx + 1} - ${Math.min(endIdx, totalProducts)} của ${totalProducts} sản phẩm`;
}

// Render phân trang
function renderPagination(totalPages) {
    pagination.innerHTML = '';

    if (totalPages <= 1) return;

    // Nút "Trước"
    if (currentPage > 1) {
        pagination.innerHTML += `
            <li class="page-item">
                <a class="page-link" href="#" onclick="goToPage(${currentPage - 1}); return false;">Trước</a>
            </li>
        `;
    }

    // Các nút trang
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
        pagination.innerHTML += `
            <li class="page-item ${i === currentPage ? 'active' : ''}">
                <a class="page-link" href="#" onclick="goToPage(${i}); return false;">${i}</a>
            </li>
        `;
    }

    // Nút "Sau"
    if (currentPage < totalPages) {
        pagination.innerHTML += `
            <li class="page-item">
                <a class="page-link" href="#" onclick="goToPage(${currentPage + 1}); return false;">Sau</a>
            </li>
        `;
    }
}

// Chuyển trang
function goToPage(page) {
    currentPage = page;
    renderTable();
    document.querySelector('.table-responsive').scrollIntoView({ behavior: 'smooth' });
}

// Event listeners
searchInput.addEventListener('input', filterByName);
sortSelect.addEventListener('change', sortProducts);
limitSelect.addEventListener('change', (e) => {
    itemsPerPage = parseInt(e.target.value);
    currentPage = 1;
    renderTable();
});
resetBtn.addEventListener('click', resetFilters);

// Gọi hàm để chạy
loadProducts();

