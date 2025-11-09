/**
 * Load all blogs
 */
async function loadBlogs() {
    const blogsContainer = document.getElementById('blogsContainer');
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');
    
    if (!blogsContainer) return;
    
    try {
        // Show loading
        if (loadingState) loadingState.style.display = 'flex';
        if (blogsContainer) blogsContainer.style.display = 'none';
        if (emptyState) emptyState.style.display = 'none';
        
        const response = await apiRequest('get_blogs.php');
        const blogs = response.data;
        
        // Hide loading
        if (loadingState) loadingState.style.display = 'none';
        
        if (blogs.length === 0) {
            // Show empty state
            if (emptyState) emptyState.style.display = 'block';
        } else {
            // Show blogs
            if (blogsContainer) blogsContainer.style.display = 'grid';
            blogsContainer.innerHTML = blogs.map(blog => createBlogCard(blog)).join('');
        }
        
    } catch (error) {
        console.error('Error loading blogs:', error);
        if (loadingState) loadingState.style.display = 'none';
        if (blogsContainer) {
            blogsContainer.style.display = 'block';
            blogsContainer.innerHTML = `
                <div class="empty-state">
                    <h3>Error Loading Blogs</h3>
                    <p>${error.message}</p>
                    <button onclick="loadBlogs()" class="btn-primary">Try Again</button>
                </div>
            `;
        }
    }
}

/**
 * Load top N blogs by views and render into #blogsContainer (used on index.html)
 * @param {number} limit
 */
async function loadTopBlogs(limit = 6) {
    const blogsContainer = document.getElementById('blogsContainer');
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');
    if (!blogsContainer) return;

    try {
        if (loadingState) loadingState.style.display = 'flex';
        blogsContainer.style.display = 'none';
        if (emptyState) emptyState.style.display = 'none';

        const response = await apiRequest('get_blogs.php');
        let blogs = response.data || [];

        // sort by views desc and take top limit
        blogs.sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0));
        const top = blogs.slice(0, limit);

        if (loadingState) loadingState.style.display = 'none';
        if (!top.length) {
            if (emptyState) emptyState.style.display = 'block';
        } else {
            blogsContainer.style.display = 'grid';
            blogsContainer.innerHTML = top.map(b => createBlogCard(b)).join('');
        }

    } catch (err) {
        console.error('Error loading top blogs:', err);
        if (loadingState) loadingState.style.display = 'none';
        if (blogsContainer) blogsContainer.innerHTML = `<div class="empty-state"><h3>Error Loading Blogs</h3><p>${err.message}</p><button onclick="loadTopBlogs(${limit})" class="btn-primary">Try Again</button></div>`;
    }
}

/**
 * Create blog card HTML
 * @param {object} blog - Blog object
 * @returns {string} HTML string
 */
function createBlogCard(blog) {
    const user = getCurrentUser();
    const isAuthor = user && Number(user.user_id) === Number(blog.user_id);
    // Add a `from` marker when linking from profile or home so the view page
    // can decide whether to show edit/delete controls.
    const currentPage = (window.location.pathname || '').split('/').pop();
    let fromParam = '';
    if (currentPage === 'profile.html') fromParam = '&from=profile';
    else if (currentPage === 'home.html' || currentPage === 'index.html') fromParam = '&from=home';
    
    // Only show edit/delete actions on the profile page (not on home/index)
    const showActions = isAuthor && currentPage === 'profile.html';

    return `
        <div class="blog-card">
            ${/* cover image if available */ ''}
            <div class="blog-card-image">
                <img loading="lazy" src="${escapeHtml(blog.cover_image || blog.cover || 'images/img1.jpg')}" alt="${escapeHtml(blog.title || 'Cover')}" class="blog-image" onerror="this.onerror=null;this.src='images/img1.jpg'" />
            </div>
            <div class="blog-card-header">
                ${showActions ? `
                    <div class="blog-actions">
                        <button class="action-btn edit" onclick="editBlog(${blog.id})">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </button>
                        <button class="action-btn delete" onclick="deleteBlog(${blog.id})">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                ` : ''}
            </div>
            
            <h3 class="blog-title">${blog.title}</h3>
            <p class="blog-excerpt">${blog.excerpt}</p>
            
            <div class="blog-meta">
                <div class="blog-author">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                    ${blog.author}
                </div>
                <div class="blog-date">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    ${blog.created_at}
                </div>
            </div>

            <div class="blog-stats">
                <div class="stat-badge">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    <strong>${Number(blog.views || 0).toLocaleString()}</strong>
                </div>
                <div class="stat-badge">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                    <strong>${Number(blog.likes || 0).toLocaleString()}</strong>
                </div>
                <div class="stat-badge">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    <strong>${Number((blog.comments && blog.comments.length) || blog.comments_count || 0).toLocaleString()}</strong>
                </div>
            </div>

            <a href="view.html?id=${blog.id}${fromParam}" class="read-more-btn">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                </svg>
                Read More
            </a>
        </div>
    `;
}

/**
 * Load single blog
 * @param {number} blogId - Blog ID
 */
async function loadSingleBlog(blogId) {
    const blogContent = document.getElementById('blogContent');
    const loadingState = document.getElementById('loadingState');
    
    if (!blogContent) return;
    
    try {
        // Show loading
        if (loadingState) loadingState.style.display = 'flex';
        if (blogContent) blogContent.style.display = 'none';
        
        const response = await apiRequest(`get_blog.php?id=${blogId}`);
        const blog = response.data;

        // Hide loading
        if (loadingState) loadingState.style.display = 'none';
        if (blogContent) blogContent.style.display = 'block';

    const user = getCurrentUser();
    const isAuthor = user && Number(user.user_id) === Number(blog.user_id);

        // Estimate read time (words / 200 wpm)
        const estimateReadTime = (text) => {
            if (!text) return '1 min read';
            const words = text.trim().split(/\s+/).length;
            const mins = Math.max(1, Math.round(words / 200));
            return `${mins} min read`;
        };

        const coverSrc = blog.cover_image || blog.cover || 'images/img1.jpg';

        blogContent.innerHTML = `
            <img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(blog.title || 'Cover')}" class="blog-hero">

            <!-- action buttons will be placed inline next to the title -->

            <div style="display:flex;align-items:center;justify-content:space-between;gap:var(--spacing-md);margin-bottom:var(--spacing-md);">
                <h1 class="article-title">${escapeHtml(blog.title || 'Untitled')}</h1>
                <div class="article-title-actions">
                    <div class="article-actions-bar" id="articleActions" style="display:none;">
                        <button class="action-btn edit" aria-label="Edit post" title="Edit post">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"></path></svg>
                        </button>
                        <button class="action-btn delete" aria-label="Delete post" title="Delete post">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </div>
                </div>
            </div>

            <div class="article-meta-row">
                <div class="meta-item">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                    <span>By <strong>${escapeHtml(blog.author || 'Unknown')}</strong></span>
                </div>
                <div class="meta-item">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    <span>${escapeHtml(blog.created_at_formatted || '')}</span>
                </div>
                <div class="meta-item">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    <span>${estimateReadTime(blog.content)}</span>
                </div>
            </div>

            <div class="article-content">
                ${markdownToHtml(blog.content || '')}
            </div>

            <div id="interactionBar" class="article-interaction" aria-label="Article interactions">
                <div class="interaction-stats" style="display:flex;align-items:center;gap:var(--spacing-md);margin-bottom:var(--spacing-md);">
                    <button id="likeBtn" class="btn-secondary stat-badge" aria-pressed="false" aria-label="Like this article" title="Like">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20.8 4.6c-1.4-1.4-3.6-1.4-5 0L12 8.4 8.2 4.6C6.8 3.2 4.6 3.2 3.2 4.6 1.8 6 1.8 8.2 3.2 9.6l8.8 8.8 8.8-8.8c1.4-1.4 1.4-3.6 0-5z"></path>
                        </svg>
                        <strong id="likesCount">0</strong>
                    </button>

                    <button class="btn-secondary stat-badge" aria-hidden="true" disabled title="Views">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                        <strong id="viewsCount">0</strong>
                    </button>

                    <button class="btn-secondary stat-badge" aria-hidden="true" disabled title="Comments">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                        </svg>
                        <strong id="commentsCount">0</strong>
                    </button>
                </div>

                <form id="commentForm" class="comment-form comment-row" aria-label="Add a comment" style="margin-bottom:var(--spacing-md); display:flex; gap:var(--spacing-sm); align-items:center;">
                    <textarea id="commentInput" class="comment-input" placeholder="Write a comment..." required></textarea>
                    <button type="submit" class="btn-primary comment-submit" aria-label="Submit comment">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                            <path d="M22 2L11 13"></path>
                            <path d="M22 2l-7 20  -2-9-9-2 18-9z"/>
                        </svg>
                    </button>
                </form>

                <div id="commentsList" class="comments-list" aria-live="polite" style="display:flex;flex-direction:column;gap:var(--spacing-sm);"></div>
            </div>

            <div class="share-section">
                <h3>Share this article</h3>
                <div class="share-buttons">
                    <a href="https://x.com/i/flow/login?lang=en" target="_blank" rel="noopener noreferrer" class="share-btn">Twitter</a>
                    <a href="https://www.linkedin.com/login" target="_blank" rel="noopener noreferrer" class="share-btn">LinkedIn</a>
                    <a href="https://mail.google.com/mail/u/0/" target="_blank" rel="noopener noreferrer" class="share-btn">Email</a>
                    <button class="share-btn" onclick="copyLink()">Copy Link</button>
                </div>
            </div>

            <div class="related-section">
                <h3>Related Articles</h3>
                <div class="related-grid" id="relatedGrid"></div>
            </div>
        `;

        // Populate stats and comments
        renderStatsFromObj({ views: blog.views, likes: blog.likes, comments_count: (blog.comments || []).length });
        renderCommentsFromArray(blog.comments || []);

        // If user is not logged in, hide interactive controls and show a guest notice
        try {
            if (!isLoggedIn()) {
                const commentFormEl = document.getElementById('commentForm');
                const likeBtnEl = document.getElementById('likeBtn');
                const interactionBarEl = document.getElementById('interactionBar');

                if (commentFormEl) commentFormEl.style.display = 'none';
                if (likeBtnEl) {
                    // Keep likes visible for guests but make them read-only
                    likeBtnEl.style.display = 'inline-block';
                    likeBtnEl.disabled = true;
                    likeBtnEl.title = 'Login to like this post';
                    likeBtnEl.classList.remove('liked');
                    likeBtnEl.removeAttribute('aria-pressed');
                }

                // Insert guest notice prompting to login/register
                if (interactionBarEl) {
                    let notice = document.getElementById('guestInteractionNotice');
                    if (!notice) {
                        notice = document.createElement('div');
                        notice.id = 'guestInteractionNotice';
                        notice.className = 'guest-note';
                        notice.style.margin = 'var(--spacing-md) 0';
                        // show plain text (no links) as requested
                        notice.textContent = 'Please login or register to like or comment on this article.';
                        interactionBarEl.parentNode.insertBefore(notice, interactionBarEl.nextSibling);
                    }
                }
            } else {
                // Remove guest notice if present for logged-in users
                const existing = document.getElementById('guestInteractionNotice');
                if (existing) existing.remove();
            }
        } catch (e) {
            // ignore
        }

        // Note: event wiring for like/comment is handled centrally in initViewInteraction
        // to avoid duplicate handlers that could cause double-submission.

        // Show edit/delete for author if applicable
        // set data attributes for ownership detection and then toggle actions
        const articleEl = document.querySelector('.blog-article');
        if (articleEl) {
            articleEl.dataset.authorId = blog.user_id || '';
            articleEl.dataset.blogId = blog.id || '';
        }
        toggleStaticArticleActionsForAuthor();

        // Related articles: only show populated list for logged-in users when viewing from home
        try {
            const paramsForRelated = new URLSearchParams(window.location.search);
            const fromForRelated = paramsForRelated.get('from');
            const relatedSection = document.querySelector('.related-section');

            // If author viewing from profile/created/edited, always hide related
            if (isAuthor && (fromForRelated === 'profile' || fromForRelated === 'created' || fromForRelated === 'edited')) {
                if (relatedSection) relatedSection.style.display = 'none';
            }

            // For guests, hide related section entirely
            if (!isLoggedIn()) {
                if (relatedSection) relatedSection.style.display = 'none';
            } else {
                // Logged-in users: if coming from home, populate related articles
                if (fromForRelated === 'home') {
                    try {
                        const allResp = await apiRequest('get_blogs.php');
                        const allBlogs = (allResp && allResp.data) ? allResp.data : [];
                        const related = findRelatedBlogs(blog, allBlogs, 4);
                        renderRelatedGrid(related);
                        if (relatedSection) relatedSection.style.display = '';
                    } catch (e) {
                        console.warn('Failed to load related blogs', e);
                        if (relatedSection) relatedSection.style.display = 'none';
                    }
                } else {
                    // If not from home, hide related for clarity
                    if (relatedSection) relatedSection.style.display = 'none';
                }
            }
        } catch (e) {
            // ignore
        }

    } catch (error) {
        console.error('Error loading blog:', error);
        if (loadingState) loadingState.style.display = 'none';
        blogContent.innerHTML = `
            <div class="empty-state">
                <h3>Error Loading Blog</h3>
                <p>${escapeHtml(error.message || 'Unknown error')}</p>
            </div>
        `;
    }
}

/**
 * Redirect to edit page for a blog
 * @param {number} blogId
 */
function editBlog(blogId) {
    window.location.href = `edit-blog.html?id=${blogId}`;
}

/**
 * Delete a blog with confirmation
 * @param {number} blogId
 */
async function deleteBlog(blogId) {
    if (!confirm('Are you sure you want to delete this blog post?')) return;

    try {
        await apiRequest(`delete_blog.php?id=${blogId}`, 'DELETE');
        // If we're on a page that lists blogs, refresh the list in-place
        const blogsContainer = document.getElementById('blogsContainer');
        const page = (window.location.pathname || '').split('/').pop();
        if (blogsContainer) {
            if (page === 'index.html') {
                // reload top blogs
                loadTopBlogs(6);
            } else {
                // reload full list (home/profile)
                loadBlogs();
            }
            return;
        }

        // Fallback: redirect to index
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Delete blog error:', error);
        alert(error.message || 'Failed to delete blog.');
    }
}

/* -----------------------
   Server-backed stats & comments (with localStorage fallback)
   The code below prefers the API endpoints implemented on the server
   but will gracefully fallback to localStorage when API calls fail.
   ----------------------- */

function _statsKey(blogId) {
    return `blog_stats_${blogId}`;
}

function _getLocalStats(blogId) {
    const raw = localStorage.getItem(_statsKey(blogId));
    if (!raw) return { views: 0, likes: 0, comments: [] };
    try { return JSON.parse(raw); } catch (e) { return { views: 0, likes: 0, comments: [] }; }
}

function _saveLocalStats(blogId, stats) {
    localStorage.setItem(_statsKey(blogId), JSON.stringify(stats));
}

async function incrementView(blogId) {
    try {
        // call server endpoint
        const res = await apiRequest('increment_view.php', 'POST', { blog_id: blogId });
        if (res && res.data && typeof res.data.views !== 'undefined') {
            const viewsEl = document.getElementById('viewsCount');
            if (viewsEl) viewsEl.textContent = Number(res.data.views).toLocaleString();
            return;
        }
    } catch (err) {
        // fall back to localStorage
        console.warn('incrementView API failed, falling back to localStorage', err);
    }

    const stats = _getLocalStats(blogId);
    stats.views = (stats.views || 0) + 1;
    _saveLocalStats(blogId, stats);
    const viewsEl = document.getElementById('viewsCount');
    if (viewsEl) viewsEl.textContent = (stats.views || 0).toLocaleString();
}

async function toggleLike(blogId) {
    // Only logged-in users can like
    if (!isLoggedIn()) {
        alert('Please login to like posts');
        return;
    }

    const likeBtn = document.getElementById('likeBtn');
    try {
        const res = await apiRequest('toggle_like.php', 'POST', { blog_id: blogId });
        if (res && res.data) {
            const likesEl = document.getElementById('likesCount');
            if (likesEl) likesEl.textContent = Number(res.data.likes || 0).toLocaleString();
            if (likeBtn) {
                likeBtn.classList.toggle('liked', res.data.action === 'liked');
            }
            return;
        }
    } catch (err) {
        console.warn('toggleLike API failed', err);
        alert(err.message || 'Failed to toggle like');
    }
}

async function addComment(blogId, text) {
    if (!text || !text.trim()) return;
    if (!isLoggedIn()) {
        alert('Please login to comment');
        return;
    }

    try {
        const payload = { blog_id: blogId, text };
        const res = await apiRequest('create_comment.php', 'POST', payload);
        if (res && res.data) {
            // Prepend the returned comment to the list
            renderCommentsFromArray([res.data].concat(getRenderedCommentsArray()));
            updateCommentsCountDisplay();
            return;
        }
    } catch (err) {
        console.warn('create_comment API failed', err);
        alert(err.message || 'Failed to submit comment');
    }
}

function updateCommentsCountDisplay() {
    const list = document.getElementById('commentsList');
    const commentsEl = document.getElementById('commentsCount');
    if (!commentsEl) return;
    const count = list ? list.children.length : 0;
    commentsEl.textContent = count.toLocaleString();
}

function renderStatsFromObj(stats) {
    const viewsEl = document.getElementById('viewsCount');
    const likesEl = document.getElementById('likesCount');
    const commentsEl = document.getElementById('commentsCount');
    if (viewsEl && typeof stats.views !== 'undefined') viewsEl.textContent = Number(stats.views).toLocaleString();
    if (likesEl && typeof stats.likes !== 'undefined') likesEl.textContent = Number(stats.likes).toLocaleString();
    if (commentsEl && typeof stats.comments_count !== 'undefined') commentsEl.textContent = Number(stats.comments_count).toLocaleString();
}

function getRenderedCommentsArray() {
    const list = document.getElementById('commentsList');
    if (!list) return [];
    const arr = [];
    for (let i = 0; i < list.children.length; i++) {
        const item = list.children[i];
        const authorEl = item.querySelector('.comment-author strong');
        const timeEl = item.querySelector('.comment-time');
        const textEl = item.querySelector('.comment-text');
        arr.push({ author: authorEl ? authorEl.textContent : 'Guest', text: textEl ? textEl.textContent : '', at: timeEl ? timeEl.getAttribute('data-at') || timeEl.textContent : new Date().toISOString() });
    }
    return arr;
}

function renderCommentsFromArray(comments) {
    const list = document.getElementById('commentsList');
    if (!list) return;
    list.innerHTML = '';
    (comments || []).forEach(c => {
        const item = document.createElement('div');
        item.className = 'comment-item';
        const timeStr = c.at ? new Date(c.at).toLocaleString() : new Date().toLocaleString();
        item.innerHTML = `
            <div class="comment-author"><strong>${escapeHtml(c.author || c.author_name || 'Guest')}</strong> <span class="comment-time" data-at="${escapeHtml(c.at || '')}">${escapeHtml(timeStr)}</span></div>
            <div class="comment-text">${escapeHtml(c.text)}</div>
        `;
        list.appendChild(item);
    });
}

function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
}

/* ------------------
   Live search & suggestions
   ------------------ */
let _searchCache = null; // cached list of blogs from get_blogs.php
let _searchDebounceTimer = null;

function debounce(fn, wait) {
    return function (...args) {
        if (_searchDebounceTimer) clearTimeout(_searchDebounceTimer);
        _searchDebounceTimer = setTimeout(() => fn.apply(this, args), wait);
    };
}

async function fetchAllBlogsCached() {
    if (_searchCache) return _searchCache;
    try {
        const res = await apiRequest('get_blogs.php');
        _searchCache = res && res.data ? res.data : [];
        return _searchCache;
    } catch (e) {
        console.warn('Search: failed to fetch blogs', e);
        return [];
    }
}

function buildSearchMatchScore(q, blog) {
    if (!q) return 0;
    const s = q.toLowerCase();
    let score = 0;
    const fields = ['title', 'excerpt', 'content', 'author'];
    for (const f of fields) {
        const v = (blog[f] || '').toString().toLowerCase();
        if (!v) continue;
        if (v === s) score += 100;
        else if (v.indexOf(s) !== -1) score += 30;
        else {
            // partial token match
            const toks = s.split(/\s+/).filter(Boolean);
            for (const t of toks) if (v.indexOf(t) !== -1) score += 5;
        }
    }
    // slightly boost popular posts
    score += (Number(blog.views) || 0) / 1000;
    return score;
}

async function performSearch(query, max = 8) {
    if (!query || !query.trim()) return [];
    const all = await fetchAllBlogsCached();
    const q = query.trim();
    const scored = all.map(b => ({ b, score: buildSearchMatchScore(q, b) }))
        .filter(x => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, max)
        .map(x => x.b);
    return scored;
}

function createSuggestionsContainer() {
    let container = document.getElementById('searchSuggestions');
    if (container) return container;
    container = document.createElement('div');
    container.id = 'searchSuggestions';
    container.className = 'search-suggestions';
    // place after search input
    const search = document.getElementById('searchInput');
    if (search && search.parentNode) {
        search.parentNode.appendChild(container);
    } else {
        document.body.appendChild(container);
    }
    return container;
}

function clearSuggestions() {
    const c = document.getElementById('searchSuggestions');
    if (c) c.innerHTML = '';
}

function renderSuggestions(results) {
    const c = createSuggestionsContainer();
    c.innerHTML = '';
    if (!results || results.length === 0) {
        c.style.display = 'none';
        return;
    }
    for (const r of results) {
        const item = document.createElement('a');
        item.className = 'search-suggestion-item';
        item.href = `view.html?id=${encodeURIComponent(r.id)}&from=home`;
        item.innerHTML = `
            <div class="s-item-left"><img src="${escapeHtml(r.cover_image || r.cover || 'images/img1.jpg')}" alt="" onerror="this.onerror=null;this.src='images/img1.jpg'"/></div>
            <div class="s-item-body">
                <div class="s-title">${escapeHtml(r.title || 'Untitled')}</div>
                <div class="s-meta">${escapeHtml(r.author || '')} • ${escapeHtml((r.excerpt || '').slice(0, 80))}</div>
            </div>
        `;
        c.appendChild(item);
    }
    c.style.display = 'block';
}

function initSearchBar() {
    const input = document.getElementById('searchInput');
    if (!input) return;

    const debounced = debounce(async (e) => {
        const q = input.value || '';
        if (!q.trim()) {
            clearSuggestions();
            return;
        }
        const results = await performSearch(q, 6);
        renderSuggestions(results);
    }, 300);

    input.addEventListener('input', debounced);

    // Hide suggestions on blur after short delay to allow clicks
    input.addEventListener('blur', () => setTimeout(clearSuggestions, 150));

    // Pressing Enter: if suggestions present, navigate to first; otherwise go to home search page
    input.addEventListener('keydown', async (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const c = document.getElementById('searchSuggestions');
            if (c && c.firstChild) {
                window.location.href = c.firstChild.getAttribute('href');
                return;
            }
            // fallback: perform search and render results on this page if blogs container exists
            const page = (window.location.pathname || '').split('/').pop();
            const blogsContainer = document.getElementById('blogsContainer');
            if (blogsContainer) {
                const res = await performSearch(input.value || '', 100);
                if (res.length) {
                    blogsContainer.innerHTML = res.map(b => createBlogCard(b)).join('');
                } else {
                    blogsContainer.innerHTML = `<div class="empty-state"><h3>No results</h3><p>No blogs matched your search.</p></div>`;
                }
            } else {
                // navigate to index with search query
                window.location.href = `index.html?search=${encodeURIComponent(input.value || '')}`;
            }
        }
    });
}

/**
 * Find related blogs for a given blog using simple heuristics:
 * 1) Other posts by same author (exclude current)
 * 2) Posts with overlapping title words (case-insensitive)
 * 3) Sort by combination of matches and views
 */
function findRelatedBlogs(current, allBlogs, limit = 4) {
    if (!current || !Array.isArray(allBlogs)) return [];
    const curId = Number(current.id || current.ID || current.blog_id || 0);

    // Precompute title words for the current blog
    const titleWords = (current.title || '').toString().toLowerCase().split(/\W+/).filter(Boolean);
    const titleSet = new Set(titleWords);

    const pools = allBlogs
        .filter(b => Number(b.id) !== curId)
        .map(b => {
            const score = (() => {
                let s = 0;
                // same author gives a strong signal
                if (current.user_id && b.user_id && Number(current.user_id) === Number(b.user_id)) s += 50;
                // title overlap
                const bTitleWords = (b.title || '').toString().toLowerCase().split(/\W+/).filter(Boolean);
                let overlap = 0;
                for (const w of bTitleWords) if (titleSet.has(w)) overlap++;
                s += overlap * 10;
                // boost by views (scaled)
                s += (Number(b.views) || 0) / 1000;
                return s;
            })();
            return { blog: b, score };
        })
        .sort((a, b) => b.score - a.score);

    return pools.slice(0, limit).map(p => p.blog);
}

function renderRelatedGrid(related) {
    const grid = document.getElementById('relatedGrid');
    if (!grid) return;
    if (!related || related.length === 0) {
        grid.innerHTML = '<div class="empty-state"><p>No related articles found.</p></div>';
        return;
    }

    // Render compact cards
    grid.innerHTML = related.map(b => {
        const img = escapeHtml(b.cover_image || b.cover || 'images/img1.jpg');
        const title = escapeHtml(b.title || 'Untitled');
        const excerpt = escapeHtml(b.excerpt || (b.content || '').slice(0, 120));
                return `
            <div class="blog-card related-card">
                <div class="blog-card-image"><img loading="lazy" src="${img}" alt="${title}" class="blog-image" onerror="this.onerror=null;this.src='images/img1.jpg'"/></div>
                <h4 class="blog-title">${title}</h4>
                <p class="blog-excerpt">${excerpt}</p>
                <a href="view.html?id=${b.id}&from=home" class="read-more-btn">Read More</a>
            </div>
        `;
    }).join('');
}

/* Initialize interaction UI on view page */
async function initViewInteraction() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || '1';
    const blogId = parseInt(id, 10) || 1;

    // Load and render the main blog content
    await loadSingleBlog(blogId);

    // Try to increment view on server (or fallback)
    await incrementView(blogId);

    // Try to load server-side blog stats & comments
    try {
        const res = await apiRequest(`get_blog.php?id=${blogId}`);
        if (res && res.data) {
            const blog = res.data;
            // server returns comments array and views/likes
            renderStatsFromObj({ views: blog.views, likes: blog.likes, comments_count: (blog.comments || []).length });
            renderCommentsFromArray(blog.comments || []);
        } else {
            // fallback to local data
            const local = _getLocalStats(blogId);
            renderStatsFromObj({ views: local.views, likes: local.likes, comments_count: (local.comments||[]).length });
            renderCommentsFromArray(local.comments || []);
        }
    } catch (err) {
        console.warn('Failed to fetch blog from API, using local stats/comments', err);
        const local = _getLocalStats(blogId);
        renderStatsFromObj({ views: local.views, likes: local.likes, comments_count: (local.comments||[]).length });
        renderCommentsFromArray(local.comments || []);
    }

    // wire buttons
    const likeBtn = document.getElementById('likeBtn');
    const commentForm = document.getElementById('commentForm');

    // If not logged in, disable like and hide comment form (guests can still view and increase views)
        if (!isLoggedIn()) {
            if (likeBtn) {
                likeBtn.disabled = true;
                likeBtn.title = 'Login to like this post';
                likeBtn.classList.remove('liked');
            }

            if (commentForm) {
                // replace form with a bold, unlinked guest prompt
                const wrapper = document.createElement('div');
                wrapper.className = 'guest-comment-prompt';
                wrapper.innerHTML = `
                    <p class="guest-note" style="margin:0 0 var(--spacing-sm) 0;">Please login or register to comment.</p>
                `;
                commentForm.parentNode.replaceChild(wrapper, commentForm);
            }

            // Ensure views count remains visible for guests (read-only)
            try {
                const viewsEl = document.getElementById('viewsCount');
                if (viewsEl) {
                    // parent button may have been marked aria-hidden or disabled; make sure it's visible
                    const parentBtn = viewsEl.closest('button');
                    if (parentBtn) {
                        parentBtn.style.display = 'inline-block';
                        parentBtn.removeAttribute('aria-hidden');
                        parentBtn.disabled = true; // read-only for guests
                        parentBtn.title = 'Views';
                    } else {
                        // fallback: make the element itself visible
                        viewsEl.style.display = '';
                    }
                }
            } catch (e) {
                // ignore any DOM errors
            }

        // still return so guest cannot wire comment submission
        if (likeBtn) likeBtn.addEventListener('click', () => { alert('Please login to like posts'); });
        return;
    }

    // Logged-in users: wire events normally
    if (likeBtn) likeBtn.addEventListener('click', () => toggleLike(blogId));

    if (commentForm) {
        commentForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const input = document.getElementById('commentInput');
            if (!input) return;
            await addComment(blogId, input.value);
            input.value = '';
        });
    }
}

// If this script is loaded on a page with the relevant elements, initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('interactionBar')) {
        initViewInteraction();
    }

    // If this page has a blogs container, decide whether to load all blogs or top blogs
    const page = (window.location.pathname || '').split('/').pop();
    const blogsContainer = document.getElementById('blogsContainer');
    if (blogsContainer) {
        if (page === 'index.html') {
            // index shows top 6 by views
            loadTopBlogs(6);
        } else {
            // home/profile and other pages show all blogs (home.html should show all)
            loadBlogs();
        }
    }

    // Welcome banner behavior on home page (one-time after login/register)
    const banner = document.querySelector('.welcome-banner');
    if (banner) {
        const justRegistered = sessionStorage.getItem('justRegistered');
        const justLoggedIn = sessionStorage.getItem('justLoggedIn');
        const user = getCurrentUser();
        const username = user ? (user.username || user.name || 'User') : 'User';

        const welcomeUsernameEl = document.getElementById('welcomeUsername');
        const welcomePrefixEl = document.getElementById('welcomePrefix');
        const cta = document.querySelector('.create-blog-cta');
        const ctaContainer = document.getElementById('ctaContainer');

        if (welcomeUsernameEl) welcomeUsernameEl.textContent = username;

        // If this visit is immediately after register/login, show banner with proper greeting
        if (justRegistered === '1' || justLoggedIn === '1') {
            // set prefix depending on whether user just registered
            if (welcomePrefixEl) {
                welcomePrefixEl.textContent = justRegistered === '1' ? 'Hi' : 'Welcome back,';
            }
            banner.style.display = 'flex';

            // Move CTA into the banner so it appears where it was before
            try {
                if (cta) banner.appendChild(cta);
            } catch (e) {
                // ignore DOM errors
            }

            // clear flags so banner is shown only once
            sessionStorage.removeItem('justRegistered');
            sessionStorage.removeItem('justLoggedIn');
        } else {
            // Hide banner by default on subsequent visits
            banner.style.display = 'none';

            // Ensure CTA is in the visible container (styled for the hidden-banner position)
            try {
                if (cta && ctaContainer) ctaContainer.appendChild(cta);
            } catch (e) {
                // ignore
            }
        }
    }
});

/**
 * Show edit/delete action buttons on the static view page only for the creator.
 * This is a client-side convenience. Server-side checks should still enforce
 * permissions when editing/deleting on the backend.
 */
function toggleStaticArticleActionsForAuthor() {
    const actionsBar = document.getElementById('articleActions');
    if (!actionsBar) return;

    // Try to determine blog id from query string (e.g. view.html?id=3)
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get('id');
    const blogId = idParam ? parseInt(idParam, 10) : null;

    // Find author display name in the article meta (strong element inside meta row)
    const authorStrong = document.querySelector('.article-meta-row .meta-item strong');
    const authorName = authorStrong ? authorStrong.textContent.trim() : null;

    const user = getCurrentUser();

    // Determine ownership. Try multiple fallbacks: user.user_id vs blog.user_id (if available
    // as data attribute), or username/name matching the displayed author name.
    let isAuthor = false;
    if (user) {
        // If the page includes a data-author-id attribute on the article, prefer that
        const articleEl = document.querySelector('.blog-article');
        if (articleEl && articleEl.dataset && articleEl.dataset.authorId) {
            // compare numeric ids when possible
            const authorIdOnPage = parseInt(articleEl.dataset.authorId, 10);
            if (!isNaN(authorIdOnPage) && user.user_id && Number(user.user_id) === authorIdOnPage) {
                isAuthor = true;
            }
        }

        // Fallback: compare username/name to displayed author name (case-insensitive)
        if (!isAuthor && authorName) {
            const uname = (user.username || user.name || user.email || '').toString().toLowerCase();
            if (uname && authorName.toLowerCase().indexOf(uname) !== -1) {
                isAuthor = true;
            } else if (uname === authorName.toLowerCase()) {
                isAuthor = true;
            }
        }
    }

    // Only show actions when the viewer came from profile (or immediately after creation)
    const from = params.get('from');
        const allowedFrom = (from === 'profile' || from === 'created');

        if (isAuthor && allowedFrom) {
            // Show the bar and wire the buttons to include blogId when calling edit/delete
            actionsBar.style.display = 'flex';

            const editBtn = actionsBar.querySelector('.action-btn.edit');
            const deleteBtn = actionsBar.querySelector('.action-btn.delete');

            if (editBtn) {
                // remove any inline onclick to avoid duplicate calls and attach proper handler
                editBtn.removeAttribute('onclick');
                editBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    if (blogId) editBlog(blogId); else editBlog();
                });
            }

            if (deleteBtn) {
                deleteBtn.removeAttribute('onclick');
                deleteBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    if (blogId) deleteBlog(blogId); else deleteBlog();
                });
            }
        } else {
            actionsBar.style.display = 'none';
        }
}

// Run the toggle on DOM ready so the static view page shows actions only for owner
document.addEventListener('DOMContentLoaded', () => {
    toggleStaticArticleActionsForAuthor();
});

// Initialize the search bar on DOM ready and handle optional ?search= query
document.addEventListener('DOMContentLoaded', async () => {
    initSearchBar();

    // If the page contains a blogs container and there's a search query in the URL, run it
    const params = new URLSearchParams(window.location.search);
    const q = params.get('search');
    const blogsContainer = document.getElementById('blogsContainer');
    if (blogsContainer && q) {
        const res = await performSearch(q, 100);
        if (res.length) {
            blogsContainer.innerHTML = res.map(b => createBlogCard(b)).join('');
        } else {
            blogsContainer.innerHTML = `<div class="empty-state"><h3>No results</h3><p>No blogs matched your search for "${escapeHtml(q)}".</p></div>`;
        }
    }
});

/**
 * Initialize create blog form: preview selected cover image and handle submit
 */
function initCreateBlogForm() {
    const form = document.getElementById('createBlogForm');
    if (!form) return;

    const fileInput = document.getElementById('coverImage');
    const preview = document.getElementById('coverPreview');
    const fileLabel = document.querySelector('.file-input-label[for="coverImage"]');

    // Update preview when a file is selected
    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) {
                if (preview) preview.innerHTML = '<span class="preview-placeholder">No image selected</span>';
                if (fileLabel) fileLabel.textContent = 'Choose Image';
                return;
            }

            if (fileLabel) fileLabel.textContent = file.name;

            // If image, show a preview
            if (file.type && file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    if (preview) preview.innerHTML = `<img src="${ev.target.result}" alt="Cover Preview" style="max-width:100%;height:auto;border-radius:6px;" />`;
                };
                reader.readAsDataURL(file);
            } else {
                if (preview) preview.innerHTML = `<span class="preview-placeholder">${file.name}</span>`;
            }
        });
    }

    // Handle form submission: send as FormData (supports image upload)
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const title = (document.getElementById('title') || {}).value || '';
        const content = (document.getElementById('content') || {}).value || '';
        const fileInput = document.getElementById('coverImage');
        const file = fileInput && fileInput.files && fileInput.files[0];

        if (!title.trim() || !content.trim()) {
            showError('errorMessage', 'Title and content are required');
            return;
        }

        showLoading('publishBtn', 'Publishing...');

        try {
            const fd = new FormData();
            fd.append('title', title.trim());
            fd.append('content', content);
            if (file) fd.append('coverImage', file);

            const resRaw = await fetch('api/create_blog.php', {
                method: 'POST',
                body: fd,
                credentials: 'same-origin'
            });

            const res = await resRaw.json();
            if (!res.success) throw new Error(res.message || 'Create failed');

            const newId = res.data && (res.data.id || res.data.ID || res.data.blog_id || (res.data.blog && res.data.blog.id));
            if (newId) {
                window.location.href = `view.html?id=${encodeURIComponent(newId)}&from=created`;
            } else {
                window.location.href = 'profile.html';
            }

        } catch (err) {
            console.error('Create blog failed', err);
            showError('errorMessage', err.message || 'Failed to publish blog');
        } finally {
            hideLoading('publishBtn');
        }
    });

    }

        // Initialize create form when present
        document.addEventListener('DOMContentLoaded', () => {
            initCreateBlogForm();
            initEditBlogForm();
        });


        /**
         * Initialize edit blog form: load blog data into the editor and handle submit
         */
        function initEditBlogForm() {
            const form = document.getElementById('editBlogForm');
            if (!form) return;

            const params = new URLSearchParams(window.location.search);
            const id = parseInt(params.get('id') || '', 10);
            if (!id) return;

            // Load blog data
            (async () => {
                try {
                    const res = await apiRequest(`get_blog.php?id=${id}`);
                    const blog = res.data;
                    // populate form
                    const idEl = document.getElementById('blogId');
                    const titleEl = document.querySelector('#editBlogForm #title');
                    const contentEl = document.querySelector('#editBlogForm #content');
                    const preview = document.getElementById('editCoverPreview');
                    if (idEl) idEl.value = blog.id || '';
                    if (titleEl) titleEl.value = blog.title || '';
                    if (contentEl) contentEl.value = blog.content || '';
                    if (preview) {
                        if (blog.cover_image) preview.innerHTML = `<img src="${escapeHtml(blog.cover_image)}" alt="Cover" style="max-width:100%;height:auto;border-radius:6px;"/>`;
                        else preview.innerHTML = '<span class="preview-placeholder">No image selected</span>';
                    }
                    // show editorCard (edit page already shows it but ensure it's visible)
                    const editorCard = document.getElementById('editorCard');
                    if (editorCard) editorCard.style.display = 'block';
                } catch (err) {
                    console.error('Failed to load blog for editing', err);
                }
            })();

            // Handle submit with FormData (support cover image replacement)
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const blogId = document.getElementById('blogId').value;
                const title = (document.querySelector('#editBlogForm #title') || {}).value || '';
                const content = (document.querySelector('#editBlogForm #content') || {}).value || '';
                const fileInput = document.querySelector('#editBlogForm input[type="file"]');
                const file = fileInput && fileInput.files && fileInput.files[0];

                if (!blogId || !title.trim() || !content.trim()) {
                    showError('errorMessage', 'Missing required fields');
                    return;
                }

                showLoading('updateBtn', 'Updating...');
                try {
                    const fd = new FormData();
                    fd.append('id', blogId);
                    fd.append('title', title.trim());
                    fd.append('content', content);
                    if (file) fd.append('coverImage', file);

                    const resp = await fetch('api/update_blog.php', { method: 'POST', body: fd, credentials: 'same-origin' });
                    const result = await resp.json();
                    if (!result.success) throw new Error(result.message || 'Update failed');

                    // Redirect to view with from=edited so related articles are hidden
                    window.location.href = `view.html?id=${encodeURIComponent(blogId)}&from=edited`;
                } catch (err) {
                    console.error('Update failed', err);
                    showError('errorMessage', err.message || 'Failed to update blog');
                } finally {
                    hideLoading('updateBtn');
                }
            });
        }


        /**
         * Copy the canonical view URL for the current blog to clipboard.
         * Uses navigator.clipboard when available and falls back to execCommand.
         */
        function copyLink() {
            // Only allow copying for logged-in (registered) users
            if (!isLoggedIn()) {
                showCopyToast('Please login or register to copy link.');
                return;
            }

            try {
                const params = new URLSearchParams(window.location.search);
                const id = params.get('id');
                const url = id ? `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(id)}` : window.location.href;

                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(url).then(() => showCopyToast('Link copied to clipboard'))
                        .catch(() => fallbackCopy(url));
                } else {
                    fallbackCopy(url);
                }
            } catch (e) {
                console.warn('copyLink failed', e);
                alert('Unable to copy link. You can manually copy the URL from the address bar.');
            }

            function fallbackCopy(text) {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.setAttribute('readonly', '');
                ta.style.position = 'absolute';
                ta.style.left = '-9999px';
                document.body.appendChild(ta);
                ta.select();
                try {
                    document.execCommand('copy');
                    showCopyToast('Link copied to clipboard');
                } catch (err) {
                    console.warn('execCommand copy failed', err);
                    alert('Copy failed. Here is the link:\n' + text);
                }
                ta.remove();
            }
        }

        /**
         * Show a small transient toast message in bottom-right corner
         */
        function showCopyToast(msg) {
            try {
                const t = document.createElement('div');
                t.className = 'copy-toast';
                t.textContent = msg;
                Object.assign(t.style, {
                    position: 'fixed',
                    bottom: '20px',
                    right: '20px',
                    background: 'rgba(20,20,20,0.95)',
                    color: '#fff',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    boxShadow: '0 6px 18px rgba(0,0,0,0.2)',
                    zIndex: 10000,
                    transition: 'opacity 250ms ease',
                    opacity: '1'
                });
                document.body.appendChild(t);
                setTimeout(() => { t.style.opacity = '0'; }, 1500);
                setTimeout(() => { if (t && t.parentNode) t.parentNode.removeChild(t); }, 1800);
            } catch (e) {
                // Last resort: fallback to alert
                alert(msg);
            }
        }