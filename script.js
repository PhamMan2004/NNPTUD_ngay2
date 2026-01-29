// Biến lưu trữ dữ liệu
let posts = [];
let comments = [];
let filteredPosts = [];
let currentPostId = null; // id của post đang chọn để thao tác comments

const apiUrl = './db.json';

// Các phần tử DOM
const searchInput = document.getElementById('searchInput');
const filterDeletedSelect = document.getElementById('filterDeletedSelect');
const resetFilterBtn = document.getElementById('resetFilterBtn');

const postTable = document.getElementById('postTable');
const postForm = document.getElementById('postForm');
const postIdInput = document.getElementById('postId');
const postTitleInput = document.getElementById('postTitle');
const postContentInput = document.getElementById('postContent');
const resetPostBtn = document.getElementById('resetPostBtn');

const currentPostTitleSpan = document.getElementById('currentPostTitle');
const commentForm = document.getElementById('commentForm');
const commentIdInput = document.getElementById('commentId');
const commentAuthorInput = document.getElementById('commentAuthor');
const commentContentInput = document.getElementById('commentContent');
const resetCommentBtn = document.getElementById('resetCommentBtn');
const commentList = document.getElementById('commentList');

// Helper: Tính ID mới (tự tăng, dạng chuỗi)
function getNextId(items) {
    if (!items.length) return '1';
    const maxId = items.reduce((max, item) => {
        const numericId = parseInt(item.id, 10);
        return Number.isNaN(numericId) ? max : Math.max(max, numericId);
    }, 0);
    return String(maxId + 1);
}

// Tải dữ liệu từ file JSON
async function loadData() {
    try {
        const response = await fetch(apiUrl);
        const data = await response.json();
        posts = (data.posts || []).map(p => ({
            ...p,
            id: String(p.id),
            isDeleted: Boolean(p.isDeleted)
        }));
        comments = (data.comments || []).map(c => ({
            ...c,
            id: String(c.id),
            postId: String(c.postId)
        }));
        filteredPosts = [...posts];
        renderPosts();
        renderComments();
    } catch (error) {
        console.error('Lỗi khi tải dữ liệu:', error);
        postTable.innerHTML = '<tr><td colspan="5" class="text-center text-danger">Không thể tải danh sách posts.</td></tr>';
    }
}

// Lọc posts theo tiêu đề + trạng thái xoá mềm
function applyPostFilters() {
    const term = searchInput.value.toLowerCase().trim();
    const filterDeleted = filterDeletedSelect.value; // all | active | deleted

    filteredPosts = posts.filter(post => {
        const matchTitle = post.title.toLowerCase().includes(term);
        let matchDeleted = true;
        if (filterDeleted === 'active') matchDeleted = !post.isDeleted;
        if (filterDeleted === 'deleted') matchDeleted = post.isDeleted;
        return matchTitle && matchDeleted;
    });

    renderPosts();
}

// Render danh sách posts
function renderPosts() {
    if (!filteredPosts.length) {
        postTable.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Không có post nào.</td></tr>';
        return;
    }

    postTable.innerHTML = filteredPosts.map(post => {
        const deletedClass = post.isDeleted ? 'post-deleted' : '';
        const statusBadge = post.isDeleted
            ? '<span class="badge-status bg-secondary text-white">Đã xoá mềm</span>'
            : '<span class="badge-status bg-success text-white">Hoạt động</span>';

        return `
        <tr class="${deletedClass}">
            <td><strong>${post.id}</strong></td>
            <td>${post.title}</td>
            <td>${statusBadge}</td>
            <td><small>${new Date(post.creationAt).toLocaleDateString('vi-VN')}</small></td>
            <td>
                <button class="btn btn-sm btn-primary me-1" onclick="editPost('${post.id}')">Sửa</button>
                <button class="btn btn-sm btn-warning me-1" onclick="toggleSoftDeletePost('${post.id}')">
                    ${post.isDeleted ? 'Khôi phục' : 'Xoá mềm'}
                </button>
                <button class="btn btn-sm btn-danger" onclick="hardDeletePost('${post.id}')">Xoá cứng</button>
                <button class="btn btn-sm btn-outline-info ms-1" onclick="selectPost('${post.id}')">Comments</button>
            </td>
        </tr>
        `;
    }).join('');
}

// Chọn post để thao tác comments
function selectPost(id) {
    currentPostId = id;
    const post = posts.find(p => p.id === id);
    currentPostTitleSpan.textContent = post ? post.title : 'Chưa chọn post';
    renderComments();
}

// Sửa post (đổ dữ liệu vào form)
function editPost(id) {
    const post = posts.find(p => p.id === id);
    if (!post) return;
    postIdInput.value = post.id;
    postTitleInput.value = post.title;
    postContentInput.value = post.content || '';
}

// Xoá mềm / khôi phục post
function toggleSoftDeletePost(id) {
    const post = posts.find(p => p.id === id);
    if (!post) return;
    post.isDeleted = !post.isDeleted;
    filteredPosts = [...posts];
    applyPostFilters();
}

// Xoá cứng post (xoá khỏi mảng + xoá comments liên quan)
function hardDeletePost(id) {
    if (!confirm('Bạn có chắc muốn xoá cứng post này?')) return;
    posts = posts.filter(p => p.id !== id);
    comments = comments.filter(c => c.postId !== id);
    filteredPosts = [...posts];
    if (currentPostId === id) {
        currentPostId = null;
        currentPostTitleSpan.textContent = 'Chưa chọn post';
    }
    renderPosts();
    renderComments();
}

// Submit form Post (Create/Update)
postForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = postIdInput.value.trim();
    const title = postTitleInput.value.trim();
    const content = postContentInput.value.trim();

    if (!title || !content) {
        alert('Tiêu đề và nội dung là bắt buộc');
        return;
    }

    const now = new Date().toISOString();

    if (id) {
        // Update
        const index = posts.findIndex(p => p.id === id);
        if (index === -1) {
            alert('Không tìm thấy post để cập nhật');
            return;
        }
        posts[index] = {
            ...posts[index],
            title,
            content,
            updatedAt: now
        };
    } else {
        // Create mới với ID tự tăng (chuỗi)
        const newId = getNextId(posts);
        const newPost = {
            id: newId,
            title,
            content,
            isDeleted: false,
            creationAt: now,
            updatedAt: now
        };
        posts.push(newPost);
    }

    filteredPosts = [...posts];
    applyPostFilters();
    resetPostForm();
});

function resetPostForm() {
    postIdInput.value = '';
    postTitleInput.value = '';
    postContentInput.value = '';
}

resetPostBtn.addEventListener('click', () => {
    resetPostForm();
});

// ================== COMMENTS ==================

// Render danh sách comments của currentPostId
function renderComments() {
    commentList.innerHTML = '';

    if (!currentPostId) {
        commentList.innerHTML = '<li class="list-group-item text-muted">Chọn một post để xem comments.</li>';
        return;
    }

    const postComments = comments.filter(c => c.postId === currentPostId);
    if (!postComments.length) {
        commentList.innerHTML = '<li class="list-group-item text-muted">Chưa có comment nào cho post này.</li>';
        return;
    }

    commentList.innerHTML = postComments.map(c => `
        <li class="list-group-item d-flex justify-content-between align-items-start">
            <div>
                <div><strong>${c.author}</strong> - <small>${new Date(c.creationAt).toLocaleString('vi-VN')}</small></div>
                <div>${c.content}</div>
            </div>
            <div>
                <button class="btn btn-sm btn-outline-primary me-1" onclick="editComment('${c.id}')">Sửa</button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteComment('${c.id}')">Xoá</button>
            </div>
        </li>
    `).join('');
}

// Sửa comment (đổ dữ liệu vào form)
function editComment(id) {
    const cmt = comments.find(c => c.id === id);
    if (!cmt) return;
    commentIdInput.value = cmt.id;
    commentAuthorInput.value = cmt.author;
    commentContentInput.value = cmt.content;
}

// Xoá comment (cứng)
function deleteComment(id) {
    if (!confirm('Bạn có chắc muốn xoá comment này?')) return;
    comments = comments.filter(c => c.id !== id);
    renderComments();
}

// Submit form Comment (Create/Update)
commentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!currentPostId) {
        alert('Vui lòng chọn một post trước khi thêm/sửa comment.');
        return;
    }

    const id = commentIdInput.value.trim();
    const author = commentAuthorInput.value.trim();
    const content = commentContentInput.value.trim();

    if (!author || !content) {
        alert('Tên người comment và nội dung là bắt buộc');
        return;
    }

    const now = new Date().toISOString();

    if (id) {
        // Update
        const index = comments.findIndex(c => c.id === id);
        if (index === -1) {
            alert('Không tìm thấy comment để cập nhật');
            return;
        }
        comments[index] = {
            ...comments[index],
            author,
            content,
            updatedAt: now
        };
    } else {
        // Create mới với ID tự tăng (chuỗi)
        const newId = getNextId(comments);
        const newComment = {
            id: newId,
            postId: currentPostId,
            author,
            content,
            creationAt: now,
            updatedAt: now
        };
        comments.push(newComment);
    }

    renderComments();
    resetCommentForm();
});

function resetCommentForm() {
    commentIdInput.value = '';
    commentAuthorInput.value = '';
    commentContentInput.value = '';
}

resetCommentBtn.addEventListener('click', () => {
    resetCommentForm();
});

// Event filters cho posts
searchInput.addEventListener('input', applyPostFilters);
filterDeletedSelect.addEventListener('change', applyPostFilters);
resetFilterBtn.addEventListener('click', () => {
    searchInput.value = '';
    filterDeletedSelect.value = 'all';
    filteredPosts = [...posts];
    renderPosts();
});

// Expose một số hàm ra global để dùng trong onclick
window.editPost = editPost;
window.toggleSoftDeletePost = toggleSoftDeletePost;
window.hardDeletePost = hardDeletePost;
window.selectPost = selectPost;
window.editComment = editComment;
window.deleteComment = deleteComment;

// Khởi động
loadData();