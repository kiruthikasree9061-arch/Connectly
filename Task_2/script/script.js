
document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);

  function toast(message) {
    const el = $("toast");
    if (!el) {
      alert(message);
      return;
    }
    el.textContent = message;
    el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 2200);
  }

  // PAGE NAVIGATION
  function showPage(page) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.querySelectorAll(".nav-link").forEach(b => b.classList.remove("active"));

    const target = $(page + "Page");
    if (!target) return toast("Page not found: " + page);

    target.classList.add("active");

    const nav = document.querySelector(`.nav-link[data-page="${page}"]`);
    if (nav) nav.classList.add("active");

    const titles = {
      home: "Home",
      explore: "Explore",
      messages: "Messages",
      notifications: "Notifications",
      profile: "My Profile"
    };

    if ($("pageTitle")) $("pageTitle").textContent = titles[page] || "Home";
  }

  document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", e => {
      e.preventDefault();
      showPage(button.dataset.page);
    });
  });

  // CREATE POST
  const KEY = "connectly_text_posts_v2";

  let posts = JSON.parse(localStorage.getItem(KEY) || "null") || [
    {
      id: 1, author: "Aarav", handle: "@aarav",
      text: "Small steps every day can create big changes!",
      likes: 12, liked: false, comments: []
    },
    {
      id: 2, author: "Meera", handle: "@meera",
      text: "Keep learning something new every day.",
      likes: 8, liked: false, comments: []
    }
  ];

  function save() {
    localStorage.setItem(KEY, JSON.stringify(posts));
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;",
      '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function render() {
    const html = [...posts].reverse().map(p => `
      <article class="post panel">
        <div class="post-head">
          <div class="avatar">${esc(p.author[0])}</div>
          <div class="post-user">
            <b>${esc(p.author)}</b>
            <small>${esc(p.handle)} · Just now</small>
          </div>
          <button class="post-menu delete-post" data-id="${p.id}">×</button>
        </div>
        <p class="post-content">${esc(p.text)}</p>
        <div class="post-actions">
          <button class="action-btn like-btn ${p.liked ? "liked" : ""}" data-id="${p.id}">
            ${p.liked ? "♥" : "♡"} ${p.likes} Likes
          </button>
          <button class="action-btn comment-toggle" data-id="${p.id}">
            ▢ ${p.comments.length} Comments
          </button>
          <button class="action-btn share-btn" data-id="${p.id}">↗ Share</button>
        </div>
        <div class="comment-area" id="comments-${p.id}">
          <div class="comment-list">
            ${p.comments.map(c => `<div class="comment"><b>${esc(c.author)}:</b> ${esc(c.text)}</div>`).join("")}
          </div>
          <form class="comment-form" data-id="${p.id}">
            <input name="comment" placeholder="Write a comment..." required>
            <button type="submit">Send</button>
          </form>
        </div>
      </article>
    `).join("");

    ["homeFeed", "exploreFeed"].forEach(id => {
      if ($(id)) $(id).innerHTML = html || '<div class="empty">No posts yet.</div>';
    });

    if ($("profileFeed")) {
      const mine = posts.filter(p => p.author === "Kiruthika");
      $("profileFeed").innerHTML = mine.length
        ? mine.map(p => renderSingle(p)).reverse().join("")
        : '<div class="empty">Your posts will appear here.</div>';
    }

    if ($("postCount")) {
      $("postCount").textContent = posts.filter(p => p.author === "Kiruthika").length;
    }
  }

  function renderSingle(p) {
    return `<article class="post panel">
      <div class="post-head"><div class="avatar">K</div><div class="post-user"><b>${esc(p.author)}</b><small>${esc(p.handle)}</small></div></div>
      <p class="post-content">${esc(p.text)}</p>
      <div class="post-actions"><span class="action-btn">♡ ${p.likes} Likes</span></div>
    </article>`;
  }

  function publish() {
    const input = $("postInput");
    if (!input || !input.value.trim()) return toast("Write something first!");

    const text = input.value.trim().replace(/https?:\/\/\S+/gi, "").trim();
    if (!text) return toast("Please enter text, not a URL.");

    posts.push({
      id: Date.now(),
      author: "Kiruthika",
      handle: "@kiruthika",
      text,
      likes: 0,
      liked: false,
      comments: []
    });

    save();
    input.value = "";
    if ($("charCount")) $("charCount").textContent = "0 / 500";
    render();
    showPage("home");
    toast("Post published!");
  }

  if ($("publishBtn")) $("publishBtn").addEventListener("click", publish);

  if ($("topCreate")) {
    $("topCreate").addEventListener("click", () => {
      showPage("home");
      $("postInput")?.focus();
    });
  }

  if ($("postInput")) {
    $("postInput").addEventListener("input", () => {
      if ($("charCount")) {
        $("charCount").textContent = $("postInput").value.length + " / 500";
      }
    });
  }

  // ALL POST BUTTONS
  document.addEventListener("click", async e => {
    const like = e.target.closest(".like-btn");
    if (like) {
      const p = posts.find(x => x.id == like.dataset.id);
      if (!p) return;
      p.liked = !p.liked;
      p.likes += p.liked ? 1 : -1;
      save();
      render();
      return;
    }

    const comment = e.target.closest(".comment-toggle");
    if (comment) {
      $("comments-" + comment.dataset.id)?.classList.toggle("open");
      return;
    }

    const del = e.target.closest(".delete-post");
    if (del) {
      if (!confirm("Delete this post?")) return;
      posts = posts.filter(p => p.id != del.dataset.id);
      save();
      render();
      toast("Post deleted!");
      return;
    }

    const share = e.target.closest(".share-btn");
    if (share) {
      const p = posts.find(x => x.id == share.dataset.id);
      if (!p) return;
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(p.text);
          toast("Post copied!");
        } else {
          prompt("Copy this post:", p.text);
        }
      } catch {
        prompt("Copy this post:", p.text);
      }
    }
  });

  // COMMENTS
  document.addEventListener("submit", e => {
    const form = e.target.closest(".comment-form");
    if (!form) return;

    e.preventDefault();
    const input = form.querySelector('input[name="comment"]');
    const value = input.value.trim();
    if (!value) return;

    const p = posts.find(x => x.id == form.dataset.id);
    if (!p) return;

    p.comments.push({ author: "Kiruthika", text: value });
    save();
    render();
    $("comments-" + p.id)?.classList.add("open");
    toast("Comment added!");
  });

  // SEARCH
  if ($("searchInput")) {
    $("searchInput").addEventListener("input", () => {
      const q = $("searchInput").value.toLowerCase();
      const result = posts.filter(p =>
        p.text.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q)
      );

      $("exploreFeed").innerHTML = result.length
        ? result.map(p => renderSingle(p)).join("")
        : '<div class="empty">No results found.</div>';
    });
  }

  // FOLLOW
  document.querySelectorAll("[data-follow]").forEach(button => {
    button.addEventListener("click", () => {
      const following = button.dataset.following !== "yes";
      button.dataset.following = following ? "yes" : "no";
      button.textContent = following ? "Following" : "Follow";
      toast(following ? "Following " + button.dataset.follow : "Unfollowed");
    });
  });

  // STORIES
  document.querySelectorAll("[data-story]").forEach(button => {
    button.addEventListener("click", () => {
      toast(button.dataset.story + " story preview");
    });
  });

  // PROFILE EDIT
  if ($("editProfileBtn")) {
    $("editProfileBtn").addEventListener("click", () => {
      const name = prompt("Enter your name:", "Kiruthika");
      if (!name || !name.trim()) return;

      const bio = prompt("Enter your bio:", $("profileBio").textContent);
      if (bio === null) return;

      $("profileName").textContent = name.trim();
      $("sideName").textContent = name.trim();
      $("profileHandle").textContent = "@" + name.trim().toLowerCase().replace(/\s+/g, "");
      $("profileBio").textContent = bio;
      document.querySelectorAll(".profile-avatar, .profile-mini .avatar, .composer-top .avatar")
        .forEach(el => el.textContent = name.trim()[0].toUpperCase());

      toast("Profile updated!");
    });
  }

  // CHAT
  let currentChat = "Aarav";
  const messages = {
    Aarav: [{ text: "Hey! Welcome to Connectly.", mine: false }],
    Meera: [{ text: "That sounds great!", mine: false }],
    Rahul: [{ text: "See you soon.", mine: false }]
  };

  function renderChat() {
    if (!$("chatMessages")) return;
    $("chatName").textContent = currentChat;
    $("chatAvatar").textContent = currentChat[0];
    $("chatMessages").innerHTML = messages[currentChat].map(m =>
      `<div class="bubble ${m.mine ? "mine" : ""}">${esc(m.text)}</div>`
    ).join("");
  }

  document.querySelectorAll("[data-chat]").forEach(button => {
    button.addEventListener("click", () => {
      currentChat = button.dataset.chat;
      document.querySelectorAll("[data-chat]").forEach(b => b.classList.toggle("active", b === button));
      renderChat();
    });
  });

  if ($("chatForm")) {
    $("chatForm").addEventListener("submit", e => {
      e.preventDefault();
      const input = $("chatInput");
      const value = input.value.trim();
      if (!value) return;

      messages[currentChat].push({ text: value, mine: true });
      renderChat();
      input.value = "";

      setTimeout(() => {
        messages[currentChat].push({ text: "Thanks for your message! This is a demo reply.", mine: false });
        renderChat();
      }, 700);
    });
  }

  // INITIALIZE
  render();
  renderChat();
  showPage("home");
});
