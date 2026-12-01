/* =========================================================
   PIXORA — FEATURES (loaded automatically by script.js)
   Notifications, follow, comments, reporting, collections,
   profile editing and profile tabs.
   Needs: backend.js and script.js (window.PIXORA, window.PIXORA_APP)
========================================================= */
(() => {
  "use strict";

  const API = window.PIXORA;
  const App = window.PIXORA_APP;
  if (!API || !App) return;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = App.escapeHTML;
  const toast = App.toast;

  let collections = [];
  let openCollectionId = null;
  let notifications = [];
  let notifTimer = null;
  let profileTab = 0;

  const me = () => App.getState().user;

  /* ---------- styles ---------- */

  const style = document.createElement("style");
  style.textContent = `
    .extras{margin-top:22px;border-top:1px solid var(--line);padding-top:16px}
    .extras h4{font:700 12px Manrope,sans-serif;margin:0 0 10px;color:#e9d3dc}
    .extra-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}
    .extra-row select{background:#171014;border:1px solid var(--line);border-radius:8px;color:#cbb9c1;padding:9px;font-size:11px;max-width:100%}
    .link-button{border:0;background:none;color:#ef8ba5;font-size:11px;padding:0;text-decoration:underline}
    .comment-list{max-height:210px;overflow:auto;display:grid;gap:12px;margin-bottom:12px;padding-right:4px}
    .comment{font-size:11px;line-height:1.5;color:#d6c3cb}
    .comment b{color:#fff;margin-right:6px}.comment small{color:#7d6e75;margin-left:6px}
    .comment .link-button{margin-left:8px;color:#9b8992;font-size:10px}
    .comment-form{display:flex;gap:8px}
    .comment-form input{flex:1;min-width:0;background:#0d090c;border:1px solid var(--line);border-radius:8px;padding:10px;color:var(--text);font-size:12px}
    .notif-head{display:flex;justify-content:flex-end;max-width:760px;margin-bottom:12px}
    .notification-item{cursor:pointer}
    .notification-item.is-read .unread{display:none}
    .collection-card{cursor:pointer}
    .collection-card:hover{border-color:#a33a57}
    .collection-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:18px}
    .collection-bar h2{font:700 20px Manrope,sans-serif;margin:0 auto 0 4px}
    .mini-remove{position:absolute;left:10px;top:10px;z-index:3;border:0;border-radius:8px;background:#35151bdd;color:#ffb1ba;padding:7px 9px;font-size:10px}
    .field-note{color:var(--faint);font-size:10px;margin-top:6px}
    .check-row{display:flex;align-items:center;gap:8px;margin-top:14px;font-size:12px;color:#d8c4cd}
    .check-row input{width:auto!important}
    .about-card{border:1px solid var(--line);border-radius:12px;padding:18px;background:#151014;max-width:560px;font-size:12px;line-height:1.7;color:#cdbac3}
    .profile-tabs button{cursor:pointer}
    .reason-list{display:grid;gap:8px;margin:14px 0}
    .avatar-edit{display:flex;gap:14px;align-items:center;margin:16px 0 4px}
    .avatar-edit input[type=file]{font-size:11px}
    .profile-avatar-preview{width:64px;height:64px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:linear-gradient(140deg,#f18ba5,#922343);font:700 24px Manrope,sans-serif;flex:none}
    .profile-avatar-preview img{width:100%;height:100%;object-fit:cover}
    .message{white-space:pre-wrap;overflow-wrap:anywhere}
    .conversation-copy b .nav-count{margin-left:6px}
    .person-row{display:flex;align-items:center;gap:12px;width:100%;border:0;background:#1a1217;border-radius:10px;padding:10px;margin-bottom:8px;text-align:left;color:var(--text)}
    .person-row:hover{background:#29151e}
    .person-row b{display:block;font-size:12px}.person-row small{color:var(--muted);font-size:10px}
    .chat-compose button:disabled{opacity:.6}
    .reason-list label{display:flex!important;gap:10px;align-items:center;margin:0!important;padding:10px;border:1px solid var(--line);border-radius:9px;font-size:12px!important}
    .reason-list input{width:auto!important}
    .user-link{cursor:pointer}.user-link:hover{text-decoration:underline}
    .creator-link.inline{display:inline-flex}
    /* download picker */
    .dl-stage{display:grid;place-items:center;margin:18px 0 6px;min-height:120px}
    .dl-frame{border-radius:18px;overflow:hidden;background:#1a1a24;box-shadow:0 14px 34px rgba(0,0,0,.5)}
    .dl-frame img{width:100%;height:100%;object-fit:cover;display:block}
    .dl-heading{font:700 14px Manrope,sans-serif;margin:18px 0 10px;color:#f1f1f6}
    .ratio-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}
    .ratio-option{text-align:left;padding:13px 14px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:#14141c;color:#fff;display:grid;gap:3px}
    .ratio-option b{font-size:14px}.ratio-option small{font-size:11px;color:var(--muted)}
    .ratio-option.selected{background:var(--accent);border-color:var(--accent);box-shadow:0 10px 26px rgba(255,61,105,.35)}
    .ratio-option.selected small{color:#ffe3ea}
    /* chat */
    .chat-panel{position:relative}
    .chat-top{gap:12px}
    .chat-top .chat-back{display:none}
    .chat-title{min-width:0;flex:1}
    .chat-title small{display:block;color:var(--muted);font-size:10px;margin-top:3px}
    .chat-title small.live{color:#5ee0a0}
    #chatAvatar{position:relative;overflow:visible}
    #chatAvatar.is-online::after{content:"";position:absolute;right:-1px;bottom:-1px;width:10px;height:10px;border-radius:50%;background:#33d17a;border:2px solid #0f0f16}
    .chat-body{gap:6px;padding:16px 14px}
    .message{position:relative;max-width:80%;padding:8px 12px 20px;font-size:13px;line-height:1.45;background:#1c1c26;border-radius:14px 14px 14px 4px}
    .message.mine{background:#c4244f;border-radius:14px 14px 4px 14px}
    .message a{color:#9ad8ff}
    .message .msg-meta{position:absolute;right:10px;bottom:4px;display:flex;gap:4px;align-items:center;font-size:9px;opacity:.75;white-space:nowrap}
    .ticks{font-size:10px;letter-spacing:-2px;color:#a8a8b6}
    .ticks.read{color:#6fd0ff}
    .message.is-deleted{font-style:italic;opacity:.7;background:#17171f}
    .message.menu-open{box-shadow:0 0 0 1px rgba(255,255,255,.2)}
    .message.flash{animation:flash 1.2s}
    @keyframes flash{0%,60%{box-shadow:0 0 0 3px rgba(255,61,105,.7)}100%{box-shadow:none}}
    .message:has(.reactions){margin-bottom:12px}
    .quote{display:grid;gap:2px;margin:0 0 6px;padding:6px 9px;border-left:3px solid var(--accent);background:rgba(0,0,0,.24);border-radius:8px;font-size:11px;cursor:pointer}
    .quote b{color:#ffb3c5;font-size:10px}.quote span{opacity:.85;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .reactions{position:absolute;left:8px;bottom:-13px;display:flex;gap:4px}
    .reaction{border:1px solid rgba(255,255,255,.14);background:#1f1f2a;color:#fff;border-radius:14px;padding:1px 7px;font-size:12px}
    .reaction.mine{border-color:var(--accent);background:#3a1626}
    .msg-menu{position:absolute;z-index:8;top:calc(100% + 6px);left:0;display:grid;gap:6px;min-width:190px}
    .message.mine .msg-menu{left:auto;right:0}
    .react-bar{display:flex;gap:2px;background:#1c1d26;border:1px solid rgba(255,255,255,.1);border-radius:26px;padding:5px 7px;box-shadow:0 10px 30px rgba(0,0,0,.5)}
    .react-bar button{border:0;background:none;font-size:19px;padding:2px 3px;border-radius:50%}
    .react-bar button:hover{background:rgba(255,255,255,.1)}
    .menu-actions{display:grid;background:#1c1d26;border:1px solid rgba(255,255,255,.1);border-radius:14px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.5)}
    .menu-actions button{border:0;background:none;color:#f1f1f6;text-align:left;padding:10px 14px;font-size:12px}
    .menu-actions button:hover{background:rgba(255,255,255,.07)}
    .menu-actions .danger{color:#ff8a9c}
    .chat-date{align-self:center;background:#1c1d26;color:#b9b9c6;font-size:10px;padding:4px 11px;border-radius:12px;margin:8px 0 4px}
    .unread-divider{align-self:stretch;text-align:center;background:rgba(255,61,105,.14);color:#ffc2d0;font-size:10px;padding:5px 10px;border-radius:10px;margin:8px 0}
    .scroll-down{position:absolute;right:16px;bottom:86px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:#1c1d26;color:#fff;font-size:16px;z-index:5;box-shadow:0 8px 20px rgba(0,0,0,.5)}
    .scroll-down[hidden]{display:none}
    .scroll-down i{position:absolute;top:-6px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:var(--accent);font-style:normal;font-size:10px;display:grid;place-items:center;padding:0 4px}
    .scroll-down i:empty{display:none}
    .compose-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px;background:#15151d;border-top:1px solid var(--line);border-left:3px solid var(--accent)}
    .compose-bar[hidden]{display:none}
    .compose-bar div{display:grid;gap:2px;min-width:0}.compose-bar b{font-size:11px;color:#ffb3c5}
    .compose-bar span{font-size:11px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .compose-bar button{border:0;background:none;color:#fff;font-size:20px}
    .chat-compose{align-items:flex-end}
    .chat-compose textarea{flex:1;min-width:0;resize:none;max-height:120px;background:#15151d;border:1px solid var(--line);border-radius:18px;padding:10px 14px;color:var(--text);font:inherit;font-size:13px;line-height:1.4}
    .chat-compose textarea:focus{outline:0;border-color:var(--accent)}
    .chat-compose #sendBtn{width:42px;height:42px;border-radius:50%;padding:0;background:var(--accent);box-shadow:0 8px 20px rgba(255,61,105,.35);font-size:16px}
    .chat-compose .icon-button{width:42px;height:42px;border-radius:50%;font-size:20px}
    .emoji-panel{position:absolute;left:10px;right:10px;bottom:66px;z-index:6;display:grid;grid-template-columns:repeat(8,1fr);gap:2px;background:#1c1d26;border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:8px;box-shadow:0 14px 34px rgba(0,0,0,.55)}
    .emoji-panel[hidden]{display:none}
    .emoji-panel button{border:0;background:none;font-size:21px;padding:5px;border-radius:8px}
    .emoji-panel button:hover{background:rgba(255,255,255,.1)}
    .muted-badge{background:#4a4a58!important}
    .conversation-avatar.is-group,.avatar.is-group{background:linear-gradient(140deg,#5b6cff,#8a3dff);font-size:18px}
    .archived-row{display:block;width:100%;text-align:left;border:0;background:#15151d;color:#e8e8ef;border-radius:10px;padding:11px 12px;margin-bottom:8px;font-size:12px}
    .archived-row:hover{background:#1c1d26}
    .message .sender{font-size:11px;font-weight:700;margin-bottom:3px}
    .message .forwarded{font-size:10px;font-style:italic;opacity:.7;margin-bottom:3px}
    .message mark{background:#ffd34d;color:#222;border-radius:3px;padding:0 2px}
    .chat-date.system{background:#2a1220;color:#ffd3de;max-width:90%;text-align:center}
    .chat-search{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#15151d;border-bottom:1px solid var(--line)}
    .chat-search[hidden]{display:none}
    .chat-search input{flex:1;min-width:0;background:#0c0c13;border:1px solid var(--line);border-radius:10px;padding:8px 12px;color:var(--text);font-size:12px}
    .chat-search span{font-size:11px;color:var(--muted);min-width:32px;text-align:center}
    .chat-search .icon-button{width:32px;height:32px;font-size:14px}
    .voice{display:flex;align-items:center;gap:10px;min-width:200px;padding:6px 8px 2px}
    .voice-play{width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:13px;flex:none}
    .voice-bar{flex:1;height:4px;border-radius:3px;background:rgba(255,255,255,.22);overflow:hidden}
    .voice-bar i{display:block;height:100%;background:#fff;border-radius:3px}
    .voice-time{font-size:11px;opacity:.85;min-width:34px;text-align:right}
    .rec-bar{display:flex;align-items:center;gap:12px;padding:12px 14px;background:#15151d;border-top:1px solid var(--line)}
    .rec-bar[hidden]{display:none}
    .rec-bar small{flex:1;color:var(--muted);font-size:11px}
    .rec-bar b{font-variant-numeric:tabular-nums}
    .rec-dot{width:10px;height:10px;border-radius:50%;background:#ff3d3d;animation:pulse 1s infinite}
    @keyframes pulse{50%{opacity:.25}}
    .rec-bar .rec-send{background:var(--accent);border-color:var(--accent);border-radius:50%}
    #micBtn{width:42px;height:42px;border-radius:50%;border:0;background:var(--accent);box-shadow:0 8px 20px rgba(255,61,105,.35);font-size:17px;color:#fff;padding:0}
    #micBtn[hidden],#sendBtn[hidden]{display:none}
    .attach-menu{position:absolute;left:12px;bottom:70px;z-index:7;display:grid;background:#1c1d26;border:1px solid rgba(255,255,255,.1);border-radius:14px;overflow:hidden;box-shadow:0 14px 34px rgba(0,0,0,.55)}
    .attach-menu[hidden]{display:none}
    .attach-menu button{border:0;background:none;color:#f1f1f6;text-align:left;padding:12px 16px;font-size:13px}
    .attach-menu button:hover{background:rgba(255,255,255,.07)}
    .picker-input{width:100%;margin:12px 0;background:#0c0c13;border:1px solid var(--line);border-radius:9px;padding:12px;color:var(--text);font-size:13px}
    .picker-chips{display:flex;flex-wrap:wrap;gap:6px}
    .picker-chips:empty{display:none}
    .person-row.picked{background:rgba(255,61,105,.16);outline:1px solid var(--accent)}
    .tick-pick{width:20px;height:20px;border-radius:50%;border:1.5px solid rgba(255,255,255,.3);flex:none}
    .person-row.picked .tick-pick{background:var(--accent);border-color:var(--accent);box-shadow:inset 0 0 0 4px #1b0f16}
    .message.has-media{padding:4px 4px 22px}
    .message.has-media .msg-text{display:block;padding:4px 8px 0}
    .message.has-media .quote{margin:4px 4px 6px}
    .chat-media{display:block;width:100%;max-width:280px;max-height:340px;object-fit:cover;border-radius:12px;cursor:zoom-in;background:#0c0c13}
    video.chat-media{cursor:default}
    .chat-media.placeholder{display:grid;place-items:center;height:140px;color:var(--muted);font-size:11px}
    .attach-tray{display:flex;gap:8px;overflow-x:auto;padding:10px 14px;background:#15151d;border-top:1px solid var(--line)}
    .attach-tray[hidden]{display:none}
    .attach-tile{position:relative;flex:none;width:64px;height:64px;border-radius:12px;overflow:hidden;background:#1a1a24}
    .attach-tile img,.attach-tile video{width:100%;height:100%;object-fit:cover}
    .attach-tile button{position:absolute;right:3px;top:3px;width:20px;height:20px;border-radius:50%;border:0;background:rgba(0,0,0,.7);color:#fff;font-size:13px;line-height:1}
    .media-view{display:grid;place-items:center;margin-top:8px}
    .media-view img{max-width:100%;max-height:60vh;border-radius:14px}
    @media(max-width:760px){
      .messages-layout{grid-template-columns:1fr!important;height:calc(100vh - 230px);min-height:480px}
      .messages-layout .chat-panel{display:none}
      .messages-layout.chat-open .conversation-panel{display:none}
      .messages-layout.chat-open .chat-panel{display:flex}
      .chat-top .chat-back{display:grid}
      .conversation-time{display:block!important}
      .conversation{flex-wrap:nowrap!important;gap:12px!important;padding:12px 8px!important}
      .conversation-avatar{width:42px!important;height:42px!important;font-size:14px!important}
      .conversation-copy b{font-size:13px!important}.conversation-copy p{font-size:11px!important}
      .message{max-width:88%}
      .emoji-panel{grid-template-columns:repeat(7,1fr)}
    }
  `;
  document.head.appendChild(style);

  /* ---------- small helpers ---------- */

  function makeModal(id, html) {
    $("#" + id)?.remove();
    const modal = document.createElement("div");
    modal.id = id;
    modal.className = "modal-backdrop";
    modal.innerHTML = `<div class="small-modal"><button class="modal-close" data-close="${id}">×</button>${html}</div>`;
    document.body.appendChild(modal);
    return modal;
  }

  const needSignIn = (message = "Sign in first.") => {
    if (me()) return false;
    toast(message);
    App.openAuth();
    return true;
  };

  function timeAgo(value) {
    const seconds = Math.max(1, Math.floor((Date.now() - new Date(value)) / 1000));
    const units = [["y", 31536000], ["mo", 2592000], ["d", 86400], ["h", 3600], ["m", 60]];
    for (const [label, size] of units) {
      if (seconds >= size) return `${Math.floor(seconds / size)}${label} ago`;
    }
    return "Just now";
  }

  const nameOf = (profile) => profile?.display_name || profile?.username || "Someone";

  /* =====================================================
     NOTIFICATIONS
  ===================================================== */

  const NOTIFICATION_TEXT = {
    follow: "started following you.",
    like: "liked your post.",
    comment: "commented on your post.",
    reply: "replied to your comment.",
    message: "sent you a message.",
    mention: "mentioned you.",
    system: "",
    moderation: "Your content was reviewed by the PIXORA team."
  };

  function setNotificationDot(count) {
    $$('.top-actions [data-page="notifications"] .tiny-dot').forEach(dot => {
      dot.style.display = count ? "" : "none";
    });
  }

  function renderNotifications() {
    const list = $("#page-notifications .notification-list");
    if (!list) return;

    if (!me()) {
      list.innerHTML = `<div class="empty-state"><h3>Sign in to see your activity.</h3>
        <button class="primary-button" id="notifSignIn">Sign in</button></div>`;
      $("#notifSignIn")?.addEventListener("click", () => App.openAuth());
      return;
    }

    if (!notifications.length) {
      list.innerHTML = `<div class="empty-state"><h3>Your activity will appear here.</h3>
        <p>Likes, follows and comments on your posts show up in this list.</p></div>`;
      return;
    }

    list.innerHTML = notifications.map(n => {
      const actor = nameOf(n.profiles);
      const initial = actor.charAt(0).toUpperCase();
      const text = NOTIFICATION_TEXT[n.notification_type] ?? "";
      const body = n.notification_type === "moderation" || !n.profiles
        ? esc(text || "You have a new notification.")
        : `<b>${esc(actor)}</b><p>${esc(text)}</p>`;

      return `
        <article class="notification-item ${n.read_at ? "is-read" : ""}" data-notification="${esc(n.id)}"
          data-entity="${esc(n.entity_type || "")}" data-entity-id="${esc(n.entity_id || "")}">
          <span class="notification-avatar">${n.profiles ? App.avatarInner(n.profiles, actor) : esc(initial)}</span>
          <div>${body}<small>${esc(timeAgo(n.created_at))}</small></div>
          <i class="unread"></i>
        </article>`;
    }).join("");
  }

  async function loadNotifications() {
    if (!me()) {
      notifications = [];
      setNotificationDot(0);
      renderNotifications();
      return;
    }
    try {
      notifications = await API.notifications.list();
      setNotificationDot(notifications.filter(n => !n.read_at).length);
      renderNotifications();
    } catch (error) {
      console.error("Notifications:", error);
    }
  }

  function installNotificationHeader() {
    const page = $("#page-notifications");
    if (!page || $("#markAllRead")) return;
    const head = document.createElement("div");
    head.className = "notif-head";
    head.innerHTML = '<button class="outline-button" id="markAllRead">Mark all as read</button>';
    page.querySelector(".page-heading")?.after(head);

    $("#markAllRead").addEventListener("click", async () => {
      if (needSignIn("Sign in to manage notifications.")) return;
      try {
        await API.notifications.markRead();
        await loadNotifications();
      } catch (error) {
        toast(error.message);
      }
    });
  }

  function startNotificationPolling() {
    clearInterval(notifTimer);
    notifTimer = setInterval(() => {
      if (me() && !document.hidden) {
        API.notifications.unread()
          .then(count => {
            setNotificationDot(count);
            if ($("#page-notifications")?.classList.contains("active")) loadNotifications();
          })
          .catch(() => {});
      }
    }, 60000);
  }

  async function openNotification(element) {
    const id = element.dataset.notification;
    const entity = element.dataset.entity;
    const entityId = element.dataset.entityId;

    if (!element.classList.contains("is-read")) {
      element.classList.add("is-read");
      API.notifications.markRead([id])
        .then(() => API.notifications.unread().then(setNotificationDot))
        .catch(() => {});
    }

    if (entity === "profile" && entityId) {
      openUserProfile(entityId);
      return;
    }

    if (entity === "conversation" && entityId) {
      App.navigate("messages");
      await loadConversations();
      openConversation(entityId);
      return;
    }

    if (entity === "post" && entityId) {
      try {
        let post = App.findPost(entityId);
        if (!post) {
          [post] = await API.posts.byIds([entityId]);
          if (post) App.registerPosts([post]);
        }
        if (post) App.openPreview(entityId);
        else toast("That post is no longer available.");
      } catch (error) {
        toast(error.message);
      }
    }
  }

  /* =====================================================
     COLLECTIONS
  ===================================================== */

  async function loadCollections() {
    if (!me()) {
      collections = [];
      renderCollections();
      return;
    }
    try {
      collections = await API.collections.list();
    } catch (error) {
      console.error("Collections:", error);
    }
    renderCollections();
  }

  async function coverImages(collection) {
    const ids = collection.items.slice(0, 3).map(i => i.post_id);
    if (!ids.length) return [];
    try {
      const posts = await API.posts.byIds(ids, { keepOrder: true });
      App.registerPosts(posts);
      return posts.map(p => p.media?.[0]).filter(m => m && m.media_type === "image").map(m => m.publicUrl);
    } catch (_) {
      return [];
    }
  }

  async function renderCollections() {
    const grid = $("#page-collections .collection-grid");
    if (!grid) return;

    if (!me()) {
      grid.innerHTML = `<div class="empty-state"><h3>Sign in to build your collections.</h3>
        <button class="primary-button" id="collSignIn">Sign in</button></div>`;
      $("#collSignIn")?.addEventListener("click", () => App.openAuth());
      return;
    }

    if (openCollectionId) {
      await renderCollectionDetail();
      return;
    }

    const covers = await Promise.all(collections.map(coverImages));

    const cards = collections.map((c, index) => {
      const images = covers[index];
      const visual = images.length
        ? `<div class="collection-images">${images.map(u => `<img src="${esc(u)}" alt="" loading="lazy">`).join("")}</div>`
        : '<div class="collection-empty">✧</div>';
      return `
        <article class="collection-card" data-open-collection="${esc(c.id)}">
          ${visual}
          <div class="collection-info">
            <span class="eyebrow">${c.is_private ? "PRIVATE" : "PUBLIC"} COLLECTION</span>
            <h3>${esc(c.title)}</h3>
            <p>${c.items.length} saved ${c.items.length === 1 ? "visual" : "visuals"}</p>
          </div>
        </article>`;
    }).join("");

    grid.innerHTML = cards + `
      <button class="new-collection" id="newCollection">
        <span>＋</span><b>Create a collection</b><small>Give your inspiration a home.</small>
      </button>`;
  }

  async function renderCollectionDetail() {
    const grid = $("#page-collections .collection-grid");
    const collection = collections.find(c => c.id === openCollectionId);

    if (!collection) {
      openCollectionId = null;
      renderCollections();
      return;
    }

    grid.innerHTML = `
      <div style="grid-column:1/-1">
        <div class="collection-bar">
          <button class="outline-button" id="collBack">← All collections</button>
          <h2>${esc(collection.title)}</h2>
          <button class="outline-button" id="collDelete">Delete collection</button>
        </div>
        <div class="masonry-grid" id="collectionPosts"></div>
      </div>`;

    try {
      const posts = await API.posts.byIds(collection.items.map(i => i.post_id), { keepOrder: true });
      App.renderInto("#collectionPosts", posts, "Nothing here yet. Open a post and choose “Add to collection”.");

      $$("#collectionPosts .pin-card").forEach(card => {
        const remove = document.createElement("button");
        remove.className = "mini-remove";
        remove.dataset.removeFromCollection = card.dataset.id;
        remove.textContent = "Remove";
        card.querySelector(".pin-image-wrap")?.appendChild(remove);
      });
    } catch (error) {
      $("#collectionPosts").innerHTML = `<div class="empty-state"><p>${esc(error.message)}</p></div>`;
    }
  }

  function openCreateCollection(afterCreate) {
    if (needSignIn("Sign in to create a collection.")) return;

    const modal = makeModal("collectionModal", `
      <div class="eyebrow">KEEP WHAT INSPIRES YOU</div>
      <h2>New <span>collection.</span></h2>
      <form id="collectionForm">
        <label>Name</label>
        <input name="title" maxlength="120" required placeholder="e.g. Anime wallpapers">
        <label>Description (optional)</label>
        <textarea name="description" rows="3" maxlength="1000"></textarea>
        <label class="check-row"><input type="checkbox" name="isPrivate" checked> Keep it private</label>
        <button class="primary-button full-button" type="submit">Create collection</button>
      </form>`);
    modal.classList.add("open");

    $("#collectionForm").addEventListener("submit", async event => {
      event.preventDefault();
      const formEl = event.currentTarget;
      const form = new FormData(formEl);
      const button = formEl.querySelector("button[type=submit]");
      button.disabled = true;

      try {
        const created = await API.collections.create({
          title: form.get("title"),
          description: form.get("description"),
          isPrivate: form.get("isPrivate") === "on"
        });
        modal.classList.remove("open");
        toast("Collection created.");
        await loadCollections();
        if (afterCreate) afterCreate(created);
      } catch (error) {
        toast(error.message);
      } finally {
        button.disabled = false;
      }
    });
  }

  /* =====================================================
     POST PREVIEW EXTRAS: follow, collections, report, comments
  ===================================================== */

  async function decoratePreview(post) {
    const copy = $("#previewContent .preview-copy");
    if (!copy || !post) return;

    copy.querySelector(".extras")?.remove();

    const state = App.getState();
    const isOwn = state.user?.id === post.creator_id;
    const creatorName = nameOf(post.profiles);
    const following = state.followingIds.includes(post.creator_id);

    const extras = document.createElement("div");
    extras.className = "extras";
    extras.dataset.postId = post.id;
    extras.innerHTML = `
      <div class="extra-row">
        ${isOwn ? "" : `<button class="outline-button" data-follow="${esc(post.creator_id)}">${following ? "Following" : "Follow " + esc(creatorName)}</button>`}
        ${isOwn ? "" : `<button class="outline-button" data-message-user="${esc(post.creator_id)}">Message</button>`}
        <button class="link-button" data-report="${esc(post.id)}">Report</button>
      </div>
      <div class="extra-row" id="collectionPicker"></div>
      <h4>Comments</h4>
      <div class="comment-list" id="commentList"><small class="muted">Loading comments…</small></div>
      <form class="comment-form" id="commentForm">
        <input name="body" maxlength="3000" placeholder="${state.user ? "Add a comment" : "Sign in to comment"}" autocomplete="off">
        <button class="primary-button" type="submit">Post</button>
      </form>`;
    copy.appendChild(extras);

    renderCollectionPicker(post);
    loadComments(post.id);
  }

  function renderCollectionPicker(post) {
    const box = $("#collectionPicker");
    if (!box) return;

    if (!me()) {
      box.innerHTML = '<button class="link-button" data-signin>Sign in to add this to a collection</button>';
      return;
    }

    if (!collections.length) {
      box.innerHTML = '<button class="outline-button" data-new-collection-for-post>＋ Add to a new collection</button>';
      return;
    }

    box.innerHTML = `
      <select id="pickCollection" aria-label="Choose a collection">
        ${collections.map(c => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join("")}
      </select>
      <button class="outline-button" data-add-to-collection="${esc(post.id)}">Add to collection</button>
      <button class="link-button" data-new-collection-for-post>New</button>`;
  }

  async function loadComments(postId) {
    const list = $("#commentList");
    if (!list) return;

    try {
      const comments = await API.comments.list(postId);
      if ($("#commentList")?.closest(".extras")?.dataset.postId !== postId) return;

      const myId = me()?.id;
      list.innerHTML = comments.length
        ? comments.map(c => `
            <div class="comment">
              <b class="user-link" data-user="${esc(c.author_id)}" style="cursor:pointer">${esc(nameOf(c.profiles))}</b>${esc(c.body)}
              <small>${esc(timeAgo(c.created_at))}</small>
              ${c.author_id === myId ? `<button class="link-button" data-delete-comment="${esc(c.id)}">Delete</button>` : ""}
            </div>`).join("")
        : '<small class="muted">No comments yet. Be the first.</small>';
    } catch (error) {
      list.innerHTML = `<small class="muted">${esc(error.message)}</small>`;
    }
  }

  function currentPreviewPostId() {
    return $("#previewContent .extras")?.dataset.postId || null;
  }

  async function toggleFollow(userId, button) {
    if (needSignIn("Sign in to follow creators.")) return;
    button.disabled = true;
    try {
      const following = await API.follows.toggle(userId);
      App.setFollowing(userId, following);
      const post = App.findPost(currentPreviewPostId());
      button.textContent = following ? "Following" : (button.dataset.name ? "Follow" : "Follow " + nameOf(post?.profiles));
      const counter = $("#userFollowers");
      if (counter && viewingUserId === userId) counter.textContent = Math.max(0, Number(counter.textContent) + (following ? 1 : -1));
      toast(following ? "You're now following this creator." : "Unfollowed.");
    } catch (error) {
      toast(error.message);
    } finally {
      button.disabled = false;
    }
  }

  function openReport(postId, userId = null) {
    if (needSignIn("Sign in to report a post.")) return;
    const post = postId ? App.findPost(postId) : null;

    const reasons = ["Spam or scam", "Nudity or sexual content", "Harassment or hate", "Violence or harm", "Copyright infringement", "Something else"];
    const modal = makeModal("reportModal", `
      <div class="eyebrow">KEEP PIXORA SAFE</div>
      <h2>Report <span>${postId ? "this post." : "this account."}</span></h2>
      <form id="reportForm">
        <div class="reason-list">
          ${reasons.map((r, i) => `<label><input type="radio" name="reason" value="${esc(r)}" ${i === 0 ? "checked" : ""}> ${esc(r)}</label>`).join("")}
        </div>
        <label>Details (optional)</label>
        <textarea name="details" rows="3" maxlength="3000" placeholder="Tell us what's wrong"></textarea>
        <button class="primary-button full-button" type="submit">Send report</button>
      </form>`);
    modal.classList.add("open");

    $("#reportForm").addEventListener("submit", async event => {
      event.preventDefault();
      const formEl = event.currentTarget;
      const form = new FormData(formEl);
      const button = formEl.querySelector("button[type=submit]");
      button.disabled = true;

      try {
        await API.reports.create({
          postId,
          reportedUserId: userId || post?.creator_id || null,
          reason: form.get("reason"),
          details: form.get("details")
        });
        modal.classList.remove("open");
        toast("Thanks. Our team will review this post.");
      } catch (error) {
        toast(error.message);
      } finally {
        button.disabled = false;
      }
    });
  }

  /* =====================================================
     PROFILE: editing and tabs
  ===================================================== */

  function openEditProfile() {
    if (needSignIn("Sign in to edit your profile.")) return;
    const profile = App.getState().profile || {};

    const modal = makeModal("profileModal", `
      <div class="eyebrow">YOUR PROFILE</div>
      <h2>Edit <span>profile.</span></h2>
      <form id="profileForm">
        <div class="avatar-edit">
          <span class="profile-avatar-preview" id="avatarPreview">${App.avatarInner(profile)}</span>
          <div>
            <input type="file" id="avatarFile" accept="image/jpeg,image/png,image/webp,image/gif">
            <button type="button" class="link-button" id="avatarRemove">Remove photo</button>
            <p class="field-note">Square photos work best. We resize it for you.</p>
          </div>
        </div>
        <label>Display name</label>
        <input name="displayName" maxlength="80" value="${esc(profile.display_name || "")}">
        <label>Bio</label>
        <textarea name="bio" rows="4" maxlength="500">${esc(profile.bio || "")}</textarea>
        <label>Website</label>
        <input name="website" type="url" placeholder="https://" value="${esc(profile.website || "")}">
        <label class="check-row"><input type="checkbox" name="isPrivate" ${profile.is_private ? "checked" : ""}> Private profile</label>
        <label class="check-row"><input type="checkbox" name="showLastSeen" id="showLastSeen" checked> Show when I was last online</label>
        <button type="button" class="link-button" id="manageBlocked" style="margin-top:12px">Blocked &amp; muted accounts</button>
        <p class="field-note">Your username (@${esc(profile.username || "")}) can't be changed here.</p>
        <button class="primary-button full-button" type="submit">Save changes</button>
      </form>`);
    modal.classList.add("open");

    API.messages.presenceSettings().then(settings => {
      const box = $("#showLastSeen");
      if (box) box.checked = settings.showLastSeen;
    }).catch(() => {});

    let removeAvatarFlag = false;
    const initialLetter = App.avatarInner({ display_name: profile.display_name, username: profile.username });

    $("#avatarFile").addEventListener("change", event => {
      const file = event.target.files?.[0];
      if (!file) return;
      removeAvatarFlag = false;
      const preview = $("#avatarPreview");
      preview.innerHTML = "";
      const img = document.createElement("img");
      img.alt = "";
      img.src = URL.createObjectURL(file);
      preview.appendChild(img);
    });

    $("#avatarRemove").addEventListener("click", () => {
      removeAvatarFlag = true;
      $("#avatarFile").value = "";
      $("#avatarPreview").innerHTML = initialLetter;
    });

    $("#profileForm").addEventListener("submit", async event => {
      event.preventDefault();
      const formEl = event.currentTarget;
      const form = new FormData(formEl);
      const button = formEl.querySelector("button[type=submit]");
      const photo = $("#avatarFile")?.files?.[0];
      button.disabled = true;

      try {
        await API.messages.setShowLastSeen(form.get("showLastSeen") === "on");
        if (photo) await API.profiles.uploadAvatar(photo);
        else if (removeAvatarFlag && profile.avatar_url) await API.profiles.removeAvatar();

        await API.profiles.update({
          displayName: form.get("displayName"),
          bio: form.get("bio"),
          website: form.get("website"),
          isPrivate: form.get("isPrivate") === "on"
        });
        modal.classList.remove("open");
        await App.refreshAccount();
        toast("Profile updated.");
      } catch (error) {
        toast(error.message);
      } finally {
        button.disabled = false;
      }
    });
  }

  async function showProfileTab(index) {
    profileTab = index;
    $$(".profile-tabs button").forEach((b, i) => b.classList.toggle("active", i === index));

    const state = App.getState();
    const grid = $("#savedGrid");
    if (!grid) return;

    if (!state.user) {
      grid.innerHTML = '<div class="empty-state"><h3>Sign in to see your profile.</h3></div>';
      return;
    }

    if (index === 0) {
      App.renderSavedGrid();
    } else if (index === 1) {
      grid.innerHTML = '<div class="empty-state"><p>Loading…</p></div>';
      try {
        const mine = await API.posts.byCreator(state.user.id);
        if (profileTab !== 1) return;
        App.renderInto("#savedGrid", mine, "Posts you publish will appear here.");
      } catch (error) {
        grid.innerHTML = `<div class="empty-state"><p>${esc(error.message)}</p></div>`;
      }
    } else {
      const p = state.profile || {};
      grid.innerHTML = `
        <div class="about-card" style="column-span:all">
          <b>${esc(nameOf(p))}</b> · @${esc(p.username || "")}<br>
          ${p.bio ? esc(p.bio) + "<br>" : ""}
          ${p.website ? `<a class="link" style="color:#ef8ba5" href="${esc(p.website)}" target="_blank" rel="noopener noreferrer">${esc(p.website)}</a><br>` : ""}
          Joined ${p.created_at ? esc(new Date(p.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })) : "—"}
          · ${p.is_private ? "Private profile" : "Public profile"}
        </div>`;
    }
  }

  /* =====================================================
     DOWNLOAD (choose the screen shape, like the original)
  ===================================================== */

  const RATIOS = [
    { key: "original", label: "Original", sub: "Keep as uploaded", ratio: null },
    { key: "9:16", label: "9:16", sub: "Phone", ratio: 9 / 16 },
    { key: "9:19.5", label: "9:19.5", sub: "Tall phone", ratio: 9 / 19.5 },
    { key: "16:9", label: "16:9", sub: "Landscape", ratio: 16 / 9 },
    { key: "1:1", label: "1:1", sub: "Square", ratio: 1 },
    { key: "4:5", label: "4:5", sub: "Portrait", ratio: 4 / 5 }
  ];

  const slugify = (text) =>
    String(text || "pixora").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "pixora";

  function saveBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  const extensionFor = (type) =>
    ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "video/mp4": "mp4", "video/webm": "webm" }[type] || "jpg");

  function loadImageElement(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That image could not be read.")); };
      img.src = url;
    });
  }

  // Centre-crops the picture to the chosen shape and saves it.
  async function cropAndSave(media, ratioKey, name) {
    const response = await fetch(media.publicUrl);
    if (!response.ok) throw new Error("Could not fetch the picture.");
    const blob = await response.blob();
    const choice = RATIOS.find(r => r.key === ratioKey) || RATIOS[0];

    if (!choice.ratio) {
      saveBlob(blob, `${name}.${extensionFor(blob.type || media.mime_type)}`);
      return;
    }

    const img = await loadImageElement(blob);
    const sw = img.naturalWidth, sh = img.naturalHeight;
    let cw = sw, ch = sh;
    if (sw / sh > choice.ratio) cw = Math.round(sh * choice.ratio);
    else ch = Math.round(sw / choice.ratio);

    const scale = Math.min(1, 4096 / Math.max(cw, ch));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(cw * scale));
    canvas.height = Math.max(1, Math.round(ch * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, Math.round((sw - cw) / 2), Math.round((sh - ch) / 2), cw, ch, 0, 0, canvas.width, canvas.height);

    const out = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!out) throw new Error("Could not prepare the picture.");
    saveBlob(out, `${name}-${ratioKey.replace(":", "x")}.jpg`);
  }

  async function openDownload(postId) {
    let post = App.findPost(postId);
    if (!post) {
      try {
        [post] = await API.posts.byIds([postId]);
        if (post) App.registerPosts([post]);
      } catch (_) { /* handled below */ }
    }
    const media = post?.media?.[0];
    if (!media) { toast("That file isn't available."); return; }

    const name = slugify(post.caption);

    if (media.media_type === "video") {
      const modal = makeModal("downloadModal", `
        <div class="eyebrow">PIXORA</div>
        <h2>Download <span>video.</span></h2>
        <p>Save this video to your device.</p>
        <button class="primary-button full-button" id="dlGo" style="margin-top:18px">Download video</button>`);
      modal.classList.add("open");
      $("#dlGo").addEventListener("click", async () => {
        const button = $("#dlGo");
        button.disabled = true;
        button.textContent = "Preparing...";
        try {
          await cropAndSave(media, "original", name);
          modal.classList.remove("open");
        } catch (_) {
          window.open(media.publicUrl, "_blank", "noopener");
        } finally {
          button.disabled = false;
          button.textContent = "Download video";
        }
      });
      return;
    }

    let selected = "original";
    let natural = 1;

    const modal = makeModal("downloadModal", `
      <div class="eyebrow">PIXORA</div>
      <h2>Download <span>wallpaper</span></h2>
      <p>Pick the shape that fits your screen. The picture is cropped from the centre.</p>
      <div class="dl-stage"><div class="dl-frame" id="dlFrame"><img id="dlImage" alt="" src="${esc(media.publicUrl)}"></div></div>
      <h4 class="dl-heading">Aspect ratio</h4>
      <div class="ratio-grid" id="ratioGrid">
        ${RATIOS.map(r => `
          <button type="button" class="ratio-option ${r.key === selected ? "selected" : ""}" data-ratio="${esc(r.key)}">
            <b>${esc(r.label)}</b><small>${esc(r.sub)}</small>
          </button>`).join("")}
      </div>
      <button class="primary-button full-button" id="dlGo" style="margin-top:20px">Download wallpaper</button>`);
    modal.classList.add("open");

    function sizeFrame() {
      const choice = RATIOS.find(r => r.key === selected);
      const ratio = choice.ratio || natural;
      const stage = $("#dlFrame")?.parentElement;
      if (!stage) return;
      const maxW = Math.min(stage.clientWidth || 280, 300);
      const maxH = 300;
      const w = Math.min(maxW, maxH * ratio);
      const frame = $("#dlFrame");
      frame.style.width = `${Math.round(w)}px`;
      frame.style.height = `${Math.round(w / ratio)}px`;
    }

    const probe = $("#dlImage");
    probe.addEventListener("load", () => {
      natural = probe.naturalWidth / probe.naturalHeight || 1;
      sizeFrame();
    });
    sizeFrame();

    $("#ratioGrid").addEventListener("click", event => {
      const option = event.target.closest("[data-ratio]");
      if (!option) return;
      selected = option.dataset.ratio;
      $$("#ratioGrid .ratio-option").forEach(o => o.classList.toggle("selected", o === option));
      sizeFrame();
    });

    $("#dlGo").addEventListener("click", async () => {
      const button = $("#dlGo");
      button.disabled = true;
      button.textContent = "Preparing...";
      try {
        await cropAndSave(media, selected, name);
        toast("Download started.");
        modal.classList.remove("open");
      } catch (error) {
        toast("Couldn't prepare that download. Opening the picture instead.");
        window.open(media.publicUrl, "_blank", "noopener");
      } finally {
        button.disabled = false;
        button.textContent = "Download wallpaper";
      }
    });
  }

  /* =====================================================
     BLOCKED & MUTED PEOPLE
  ===================================================== */

  let blockedIds = [];
  let mutedIds = [];

  async function loadRelations() {
    if (!me()) { blockedIds = []; mutedIds = []; return; }
    try {
      const [blocks, mutes] = await Promise.all([API.blocks.list(), API.mutes.list()]);
      blockedIds = blocks.map(b => b.id);
      mutedIds = mutes.map(m => m.id);
    } catch (error) {
      console.error("Blocked and muted lists:", error);
    }
  }

  async function setBlocked(userId, block) {
    if (needSignIn("Sign in first.")) return false;
    try {
      if (block) {
        await API.blocks.add(userId);
        App.setFollowing(userId, false);
        if (!blockedIds.includes(userId)) blockedIds.push(userId);
        toast("Blocked. They can no longer see your posts or message you.");
      } else {
        await API.blocks.remove(userId);
        blockedIds = blockedIds.filter(i => i !== userId);
        toast("Unblocked.");
      }
      App.refreshFeed();
      loadConversations();
      return true;
    } catch (error) {
      toast(error.message);
      return false;
    }
  }

  async function setMutedUser(userId, mute) {
    if (needSignIn("Sign in first.")) return false;
    try {
      if (mute) {
        await API.mutes.add(userId);
        if (!mutedIds.includes(userId)) mutedIds.push(userId);
        toast("Muted. Their posts are hidden from your feed.");
      } else {
        await API.mutes.remove(userId);
        mutedIds = mutedIds.filter(i => i !== userId);
        toast("Unmuted.");
      }
      App.refreshFeed();
      return true;
    } catch (error) {
      toast(error.message);
      return false;
    }
  }

  async function openBlockedList() {
    const modal = makeModal("blockedModal", `
      <div class="eyebrow">PRIVACY</div>
      <h2>Blocked &amp; <span>muted.</span></h2>
      <div id="blockedBody"><p class="field-note">Loading…</p></div>`);
    modal.classList.add("open");

    try {
      const [blocks, mutes] = await Promise.all([API.blocks.list(), API.mutes.list()]);
      const row = (item, kind) => `
        <div class="person-row" style="cursor:default">
          <span class="avatar">${App.avatarInner(item.profile || {})}</span>
          <span style="flex:1"><b>${esc(nameOf(item.profile))}</b><small>@${esc(item.profile?.username || "")}</small></span>
          <button class="outline-button" data-undo="${kind}" data-id="${esc(item.id)}">${kind === "block" ? "Unblock" : "Unmute"}</button>
        </div>`;

      $("#blockedBody").innerHTML =
        (blocks.length ? `<h4 class="dl-heading">Blocked</h4>${blocks.map(b => row(b, "block")).join("")}` : "") +
        (mutes.length ? `<h4 class="dl-heading">Muted</h4>${mutes.map(m => row(m, "mute")).join("")}` : "") +
        (!blocks.length && !mutes.length ? '<p class="field-note">You haven\'t blocked or muted anyone.</p>' : "");
    } catch (error) {
      $("#blockedBody").innerHTML = `<p class="field-note">${esc(error.message)}</p>`;
    }
  }

  /* =====================================================
     SOMEONE ELSE'S PROFILE
  ===================================================== */

  let prevPage = "home";
  let viewingUserId = null;

  async function openUserProfile(userId) {
    if (!userId) return;
    if (userId === me()?.id) { App.navigate("profile"); return; }

    $("#previewModal")?.classList.remove("open");

    let page = $("#page-user");
    if (!page) {
      page = document.createElement("section");
      page.className = "page";
      page.id = "page-user";
      const footer = $(".footer");
      if (footer) footer.before(page);
      else $(".main-area")?.appendChild(page);
    }

    viewingUserId = userId;
    page.innerHTML = '<div class="empty-state"><p>Loading profile…</p></div>';
    App.navigate("user");

    const back = '<button class="outline-button" data-back style="margin-bottom:16px">← Back</button>';

    try {
      const [profile, stats] = await Promise.all([API.profiles.get(userId), API.profiles.stats(userId)]);
      if (viewingUserId !== userId) return;

      if (!profile) {
        page.innerHTML = `${back}<div class="empty-state"><h3>This profile is private or unavailable.</h3></div>`;
        return;
      }

      const state = App.getState();
      const following = state.followingIds.includes(userId);
      const blocked = blockedIds.includes(userId);
      const name = nameOf(profile);

      page.innerHTML = `
        ${back}
        <div class="profile-cover"><div class="cover-orb"></div></div>
        <div class="profile-main">
          <div class="profile-avatar">${App.avatarInner(profile)}</div>
          <div class="profile-actions">
            ${blocked ? "" : `<button class="primary-button" data-follow="${esc(userId)}" data-name="${esc(name)}">${following ? "Following" : "Follow"}</button>
            <button class="outline-button" data-message-user="${esc(userId)}">Message</button>`}
            <button class="icon-button" data-user-menu="${esc(userId)}" aria-label="More">⋯</button>
          </div>
          <h1>${esc(name)}</h1>
          <p class="profile-handle">@${esc(profile.username || "")}</p>
          <p class="profile-bio">${esc(profile.bio || "")}</p>
          ${profile.website ? `<p><a style="color:#ff7a99" href="${esc(profile.website)}" target="_blank" rel="noopener noreferrer">${esc(profile.website)}</a></p>` : ""}
          <div class="profile-stats">
            <span><b>${stats.posts}</b> <small>Posts</small></span>
            <span><b id="userFollowers">${stats.followers}</b> <small>Followers</small></span>
            <span><b>${stats.following}</b> <small>Following</small></span>
          </div>
          ${blocked ? '<div class="empty-state"><h3>You blocked this account.</h3><p>Unblock them from the ⋯ menu to see their posts.</p></div>' : '<div class="masonry-grid" id="userPosts"></div>'}
        </div>`;

      if (!blocked) {
        const posts = await API.posts.byCreator(userId);
        if (viewingUserId !== userId) return;
        App.renderInto("#userPosts", posts, "No posts yet.");
      }
    } catch (error) {
      page.innerHTML = `${back}<div class="empty-state"><p>${esc(error.message)}</p></div>`;
    }
  }

  function openUserMenu(userId) {
    const blocked = blockedIds.includes(userId);
    const muted = mutedIds.includes(userId);

    const modal = makeModal("userMenuModal", `
      <div class="eyebrow">OPTIONS</div>
      <h2>This <span>account.</span></h2>
      <div style="display:grid;gap:10px;margin-top:16px">
        <button class="outline-button" data-menu="mute">${muted ? "Unmute their posts" : "Mute their posts"}</button>
        <button class="outline-button" data-menu="block">${blocked ? "Unblock" : "Block"}</button>
        <button class="outline-button" data-menu="report">Report account</button>
      </div>
      <p class="field-note">Muting hides their posts from your feed. Blocking also stops them seeing your posts, following, commenting and messaging you.</p>`);
    modal.classList.add("open");

    modal.addEventListener("click", async event => {
      const item = event.target.closest("[data-menu]");
      if (!item) return;
      modal.classList.remove("open");
      if (item.dataset.menu === "mute") await setMutedUser(userId, !muted);
      if (item.dataset.menu === "block") {
        if (blocked || window.confirm("Block this account?")) await setBlocked(userId, !blocked);
      }
      if (item.dataset.menu === "report") openReport(null, userId);
      if (viewingUserId === userId && $("#page-user")?.classList.contains("active")) openUserProfile(userId);
    });
  }

  /* =====================================================
     MESSAGES (WhatsApp-style)
     replies, reactions, edit, delete for everyone, forward, voice notes,
     photos, groups, read/delivered ticks, typing, online / last seen,
     pin, archive, clear, mute, search in chat
  ===================================================== */

  let conversations = [];
  let activeConversationId = null;
  let chatMessages = [];
  let unsubscribeChat = null;
  let room = null;
  let inboxTimer = null;
  let inboxLoading = false;
  let loadAgain = false;
  let messagingUserId = null;
  let replyTo = null;
  let editingId = null;
  let openMenuId = null;
  let dividerBeforeId = null;
  let dividerCount = 0;
  let onlineIds = [];
  let typingIds = new Set();
  const typingTimers = new Map();
  let newBelow = 0;
  let chatAttachments = [];
  const chatPreviewUrls = [];
  const groupMembers = new Map();         // conversation id -> [{ user_id, role, profile }]
  const lastSeenMap = new Map();          // user id -> ISO time or null
  let showArchived = false;
  let searchTerm = "";
  let searchOpen = false;
  let searchHits = [];
  let searchIndex = -1;
  let lastDeliveredCall = 0;
  let lastSeenTimer = null;

  // voice notes: recording
  let recorder = null, recStream = null, recChunks = [], recTimer = null, recStart = 0, recCancelled = false;
  // voice notes: one shared player so playback survives the chat redrawing
  const voice = { audio: typeof Audio === "function" ? new Audio() : null, id: null };

  const EDIT_WINDOW_MS = 15 * 60 * 1000;
  const EMOJI_SET = ["😀","😂","🥹","😍","😘","🥰","😎","🤔","😅","😭","😮","😡","👍","👎","👏","🙏","💪","🔥","❤️","💔","🎉","✨","💯","👀","🙌","😴","🤝","🤩","😇","🥳","😬","🙄","😉","😋","🤗","🤭","🫶","💀","🌹","⭐"];

  const isGroup = (c) => c?.conversation_type === "group";
  const conversationName = (c) => isGroup(c) ? (c.title || "Group") : (c?.display_name || c?.username || "PIXORA member");
  const avatarOf = (c) => isGroup(c) ? "👥" : App.avatarInner({ avatar_url: c?.avatar_url }, conversationName(c));
  const activeConversation = () => conversations.find(c => c.conversation_id === activeConversationId);
  const bodyOf = (m) => m.body || (m.message_type === "media" ? mediaLabel(m.attachments?.[0]?.mime_type) : "");

  function mediaLabel(mime) {
    if (String(mime || "").startsWith("audio/")) return "🎤 Voice message";
    if (String(mime || "").startsWith("video/")) return "🎥 Video";
    return "📷 Photo";
  }

  const fmtTime = (value) => new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const fmtClock = (s) => { s = Math.max(0, Math.round(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

  function dayLabel(value) {
    const d = new Date(value);
    const today = new Date();
    const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((startOf(today) - startOf(d)) / 86400000);
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    if (diff < 7) return d.toLocaleDateString([], { weekday: "long" });
    return d.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
  }

  const linkify = (text) =>
    esc(text).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');

  function highlight(text) {
    if (!searchTerm) return linkify(text);
    const pattern = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    return String(text).split(pattern)
      .map((part, i) => (i % 2 ? `<mark>${esc(part)}</mark>` : linkify(part))).join("");
  }

  function senderName(userId) {
    const c = activeConversation();
    if (userId === me()?.id) return "You";
    if (!isGroup(c)) return conversationName(c || {});
    const member = (groupMembers.get(activeConversationId) || []).find(x => x.user_id === userId);
    return nameOf(member?.profile) === "Someone" ? "Member" : nameOf(member?.profile);
  }

  const hueOf = (id) => [...String(id)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7);

  // grey ✓ sent, grey ✓✓ delivered, blue ✓✓ read (in a group: when EVERYONE has read it)
  function tickState(createdAt, readAt, deliveredAt) {
    const at = new Date(createdAt);
    if (readAt && new Date(readAt) >= at) return "read";
    if (deliveredAt && new Date(deliveredAt) >= at) return "delivered";
    return "sent";
  }
  function ticksHTML(state) {
    return `<span class="ticks ${state === "read" ? "read" : ""}" title="${state}">${state === "sent" ? "✓" : "✓✓"}</span>`;
  }
  function ticksFor(message) {
    const c = activeConversation();
    return ticksHTML(tickState(message.created_at, c?.other_last_read_at, c?.other_last_delivered_at));
  }

  function setUnreadBadge() {
    const total = conversations.reduce((sum, c) => sum + (c.is_muted || c.archived_at ? 0 : (c.unread_count || 0)), 0);
    const nav = $('#sidebar .nav-item[data-page="messages"]');
    if (!nav) return;
    nav.querySelector(".nav-count")?.remove();
    if (total) {
      const badge = document.createElement("i");
      badge.className = "nav-count";
      badge.textContent = total > 99 ? "99+" : String(total);
      nav.appendChild(badge);
    }
  }

  function previewText(c) {
    if (c.last_deleted) return "🚫 This message was deleted";
    if (c.last_message_type === "media") return mediaLabel(c.last_media_mime) + (c.last_body ? " " + c.last_body : "");
    return c.last_body || (isGroup(c) ? "Group created" : "Say hello");
  }

  /* ---------- inbox ---------- */

  function renderConversationList() {
    const list = $("#conversationList");
    if (!list) return;

    if (!me()) {
      list.innerHTML = '<div class="empty-state"><p>Sign in to see your messages.</p></div>';
      return;
    }

    const term = ($("#conversationSearch")?.value || "").trim().toLowerCase();
    const archivedCount = conversations.filter(c => c.archived_at).length;
    const items = conversations.filter(c =>
      Boolean(c.archived_at) === showArchived &&
      `${conversationName(c)} ${c.username || ""}`.toLowerCase().includes(term));

    let html = "";
    if (showArchived) html += '<button class="archived-row" data-archived-toggle>← Back to chats</button>';
    else if (archivedCount) html += `<button class="archived-row" data-archived-toggle>🗄 Archived (${archivedCount})</button>`;

    if (!items.length) {
      html += `<div class="empty-state"><p>${conversations.length ? (showArchived ? "No archived chats." : "No conversations match.") : "No conversations yet."}</p></div>`;
      list.innerHTML = html;
      return;
    }

    html += items.map(c => {
      const mineLast = c.last_sender_id === me()?.id && !c.last_deleted && (c.last_body || c.last_message_type === "media");
      const state = tickState(c.last_at, c.other_last_read_at, c.other_last_delivered_at);
      const who = isGroup(c) && c.last_message_type !== "system" && c.last_sender_id && !c.last_deleted
        ? (c.last_sender_id === me()?.id ? "You: " : (c.last_sender_name ? c.last_sender_name + ": " : "")) : "";
      const badge = c.unread_count ? `<i class="nav-count ${c.is_muted ? "muted-badge" : ""}">${c.unread_count}</i>` : "";
      return `
      <div class="conversation ${c.conversation_id === activeConversationId ? "active" : ""}" data-conversation="${esc(c.conversation_id)}">
        <span class="conversation-avatar ${isGroup(c) ? "is-group" : ""}">${avatarOf(c)}</span>
        <div class="conversation-copy">
          <b>${c.pinned_at ? "📌 " : ""}${esc(conversationName(c))}${c.is_muted ? ' <span title="Muted">🔇</span>' : ""}${badge}</b>
          <p>${mineLast ? ticksHTML(state) + " " : ""}${esc(who + previewText(c))}</p>
        </div>
        <span class="conversation-time">${esc(timeAgo(c.last_at))}</span>
      </div>`;
    }).join("");
    list.innerHTML = html;
  }

  async function loadConversations() {
    if (!me()) {
      conversations = [];
      renderConversationList();
      setUnreadBadge();
      return;
    }
    if (inboxLoading) { loadAgain = true; return; }
    inboxLoading = true;

    try {
      const before = activeConversation();
      const beforeSignature = before ? `${before.other_last_read_at}|${before.other_last_delivered_at}|${before.title}` : "";

      conversations = await API.messages.conversations();

      // you were removed from, or left, the open chat
      if (activeConversationId && !activeConversation()) closeConversation();

      const active = activeConversation();
      if (active) active.unread_count = 0;       // the chat you are looking at is read
      renderConversationList();
      setUnreadBadge();
      updateChatHeader();

      if (active && beforeSignature && beforeSignature !== `${active.other_last_read_at}|${active.other_last_delivered_at}|${active.title}`) {
        renderChatMessages();
      }

      // tell senders their messages reached this device
      if (conversations.some(c => c.unread_count) && Date.now() - lastDeliveredCall > 10000) {
        lastDeliveredCall = Date.now();
        API.messages.markDelivered().catch(() => {});
      }
    } catch (error) {
      console.error("Conversations:", error);
    } finally {
      inboxLoading = false;
      if (loadAgain) { loadAgain = false; loadConversations(); }
    }
  }

  /* ---------- chat header ---------- */

  function lastSeenText(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    const label = dayLabel(iso);
    return label === "Today" ? `last seen today at ${fmtTime(d)}`
      : label === "Yesterday" ? `last seen yesterday at ${fmtTime(d)}`
      : `last seen ${d.toLocaleDateString([], { day: "numeric", month: "short" })}`;
  }

  function statusText(c) {
    if (!c) return "";
    if (isGroup(c)) {
      const names = [...typingIds].map(senderName);
      if (names.length === 1) return `${names[0]} is typing…`;
      if (names.length > 1) return "Several people are typing…";
      return `${c.member_count} members`;
    }
    if (typingIds.has(c.other_user_id)) return "typing…";
    if (onlineIds.includes(c.other_user_id)) return "online";
    return lastSeenText(lastSeenMap.get(c.other_user_id)) || (c.username ? "@" + c.username : "");
  }

  function updateChatHeader() {
    const c = activeConversation();
    const status = $("#chatStatus");
    if (status && c) {
      status.textContent = statusText(c);
      status.classList.toggle("live", typingIds.size > 0 || (!isGroup(c) && onlineIds.includes(c.other_user_id)));
    }
    const title = $("#chatTitleText");
    if (title && c) title.textContent = conversationName(c);
    $("#chatAvatar")?.classList.toggle("is-online", Boolean(c && !isGroup(c) && onlineIds.includes(c.other_user_id)));
  }

  /* ---------- chat panel ---------- */

  function renderChatPanel() {
    const panel = $("#chatPanel");
    if (!panel) return;

    if (!me()) {
      panel.innerHTML = `<div class="chat-empty"><span class="empty-icon">✉</span>
        <h3>Sign in to start chatting.</h3>
        <button class="primary-button" id="chatSignIn">Sign in</button></div>`;
      $("#chatSignIn")?.addEventListener("click", () => App.openAuth());
      $(".messages-layout")?.classList.remove("chat-open");
      return;
    }

    const c = activeConversation();
    if (!c) {
      panel.innerHTML = `<div class="chat-empty"><span class="empty-icon">✉</span>
        <h3>Your conversations live here.</h3>
        <p>Choose a conversation or start a new one.</p>
        <button class="primary-button" data-new-message>Start a conversation</button></div>`;
      $(".messages-layout")?.classList.remove("chat-open");
      return;
    }

    $(".messages-layout")?.classList.add("chat-open");

    panel.innerHTML = `
      <div class="chat-top">
        <button class="icon-button chat-back" id="chatBack" aria-label="Back to chats">←</button>
        <span class="conversation-avatar ${isGroup(c) ? "is-group" : ""}" id="chatAvatar">${avatarOf(c)}</span>
        <div class="chat-title" data-chat-header style="cursor:pointer">
          <b id="chatTitleText">${esc(conversationName(c))}</b><small id="chatStatus">${esc(statusText(c))}</small>
        </div>
        <button class="icon-button" id="chatMenuBtn" aria-label="Chat options">⋮</button>
      </div>
      <div class="chat-search" id="chatSearchBar" ${searchOpen ? "" : "hidden"}>
        <input id="chatSearchInput" type="search" placeholder="Search in this chat" value="${esc(searchTerm)}" autocomplete="off">
        <span id="chatSearchCount"></span>
        <button class="icon-button" data-search-step="-1" aria-label="Previous">↑</button>
        <button class="icon-button" data-search-step="1" aria-label="Next">↓</button>
        <button class="icon-button" data-search-close aria-label="Close search">×</button>
      </div>
      <div class="chat-body" id="chatBody"></div>
      <button class="scroll-down" id="scrollDown" hidden>↓<i id="scrollDownCount"></i></button>
      <div class="compose-bar" id="replyBar" hidden></div>
      <div class="attach-tray" id="attachTray" hidden></div>
      <div class="rec-bar" id="recBar" hidden>
        <span class="rec-dot"></span><b id="recTime">0:00</b><small>Recording… tap send when you're done</small>
        <button type="button" class="icon-button" data-rec-cancel aria-label="Cancel recording">🗑</button>
        <button type="button" class="icon-button rec-send" data-rec-send aria-label="Send voice note">➤</button>
      </div>
      <div class="attach-menu" id="attachMenu" hidden>
        <button type="button" data-attach-gallery>🖼 Photos &amp; videos</button>
        <button type="button" data-attach-camera>📷 Camera</button>
      </div>
      <input type="file" id="chatFileInput" multiple hidden accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm">
      <input type="file" id="chatCameraInput" hidden accept="image/*" capture="environment">
      <form class="chat-compose" id="chatForm">
        <button type="button" class="icon-button" id="emojiBtn" aria-label="Emoji">☺</button>
        <button type="button" class="icon-button" id="attachBtn" aria-label="Attach">📎</button>
        <textarea name="body" rows="1" maxlength="5000" placeholder="Write a message" aria-label="Message"></textarea>
        <button type="button" id="micBtn" aria-label="Record a voice note">🎤</button>
        <button type="submit" id="sendBtn" aria-label="Send" hidden>➤</button>
      </form>
      <div class="emoji-panel" id="emojiPanel" hidden>${EMOJI_SET.map(e => `<button type="button" data-emoji="${e}">${e}</button>`).join("")}</div>`;

    wireComposer();
    renderChatMessages({ stick: true });
    renderReplyBar();
    renderAttachTray();
  }

  // the mic shows when there is nothing to send, the send arrow when there is
  function updateSendMode() {
    const area = $("#chatForm textarea");
    const hasContent = Boolean(area?.value.trim()) || chatAttachments.length > 0 || Boolean(editingId);
    const send = $("#sendBtn"), mic = $("#micBtn");
    if (send) send.hidden = !hasContent;
    if (mic) mic.hidden = hasContent;
  }

  function wireComposer() {
    const area = $("#chatForm textarea");
    const body = $("#chatBody");
    if (!area) return;

    const grow = () => {
      area.style.height = "auto";
      area.style.height = Math.min(area.scrollHeight, 120) + "px";
    };

    area.addEventListener("input", () => {
      grow();
      updateSendMode();
      if (area.value.trim()) {
        room?.sendTyping(true);
        clearTimeout(wireComposer.timer);
        wireComposer.timer = setTimeout(() => room?.sendTyping(false), 2500);
      }
    });

    area.addEventListener("keydown", event => {
      // On phones Enter adds a new line (use the send button); on computers Enter sends.
      const touch = window.matchMedia?.("(pointer: coarse)").matches;
      if (event.key === "Enter" && !event.shiftKey && !touch) {
        event.preventDefault();
        $("#chatForm")?.requestSubmit?.();
      }
      if (event.key === "Escape") cancelReplyOrEdit();
    });

    body?.addEventListener("scroll", () => {
      if (isNearBottom()) {
        newBelow = 0;
        $("#scrollDown")?.setAttribute("hidden", "");
      } else {
        $("#scrollDown")?.removeAttribute("hidden");
      }
    });

    $("#chatSearchInput")?.addEventListener("input", event => {
      searchTerm = event.target.value.trim();
      runChatSearch();
    });

    updateSendMode();
  }

  function isNearBottom() {
    const b = $("#chatBody");
    return !b || b.scrollHeight - b.scrollTop - b.clientHeight < 120;
  }

  function reactionSummary(message) {
    const groups = new Map();
    for (const r of message.reactions || []) {
      const g = groups.get(r.emoji) || { count: 0, mine: false };
      g.count += 1;
      if (r.user_id === me()?.id) g.mine = true;
      groups.set(r.emoji, g);
    }
    return [...groups.entries()];
  }

  function voiceHTML(m, att) {
    const playing = voice.id === m.id && voice.audio && !voice.audio.paused;
    const progress = voice.id === m.id && voice.audio?.duration ? (voice.audio.currentTime / voice.audio.duration) * 100 : 0;
    const total = att.duration || (voice.id === m.id ? voice.audio?.duration : 0);
    return `<div class="voice" data-voice="${esc(m.id)}">
      <button type="button" class="voice-play" data-play="${esc(m.id)}" aria-label="Play">${playing ? "⏸" : "▶"}</button>
      <div class="voice-bar"><i style="width:${progress}%"></i></div>
      <span class="voice-time">${fmtClock(total)}</span></div>`;
  }

  function bubbleHTML(m) {
    const mine = m.sender_id === me()?.id;
    const group = isGroup(activeConversation());
    const cls = `message ${mine ? "mine" : ""} ${openMenuId === m.id ? "menu-open" : ""}`;

    if (m.deleted_at) {
      return `<div class="${cls} is-deleted" data-message="${esc(m.id)}">🚫 This message was deleted
        <span class="msg-meta">${esc(fmtTime(m.created_at))}</span></div>`;
    }

    if (m.message_type === "system") {
      return `<div class="chat-date system">${esc(m.body)}</div>`;
    }

    const quoted = m.reply_to_id ? chatMessages.find(x => x.id === m.reply_to_id) : null;
    const quote = m.reply_to_id ? `
      <div class="quote" data-jump="${esc(m.reply_to_id)}">
        <b>${quoted ? esc(senderName(quoted.sender_id)) : "Message"}</b>
        <span>${quoted ? (quoted.deleted_at ? "🚫 This message was deleted" : esc(bodyOf(quoted).slice(0, 90))) : "Original message unavailable"}</span>
      </div>` : "";

    const reactions = reactionSummary(m);
    const reactionRow = reactions.length ? `<div class="reactions">${reactions.map(([emoji, g]) =>
      `<button class="reaction ${g.mine ? "mine" : ""}" data-react="${esc(emoji)}" data-id="${esc(m.id)}">${emoji}${g.count > 1 ? ` ${g.count}` : ""}</button>`).join("")}</div>` : "";

    const media = m.message_type === "media"
      ? ((m.attachments || []).map(att => !att.url ? '<div class="chat-media placeholder">Loading…</div>'
          : att.media_type === "audio" ? voiceHTML(m, att)
          : att.media_type === "video" ? `<video class="chat-media" src="${esc(att.url)}" controls playsinline preload="metadata"></video>`
          : `<img class="chat-media" data-open-media="${esc(m.id)}" src="${esc(att.url)}" alt="Photo" loading="lazy">`).join("")
        || '<div class="chat-media placeholder">Loading…</div>')
      : "";

    const withinEdit = mine && m.message_type === "text" && Date.now() - new Date(m.created_at) <= EDIT_WINDOW_MS;
    const menu = openMenuId === m.id ? `
      <div class="msg-menu">
        <div class="react-bar">${API.messages.REACTIONS.map(e => `<button data-react="${esc(e)}" data-id="${esc(m.id)}">${e}</button>`).join("")}</div>
        <div class="menu-actions">
          <button data-reply="${esc(m.id)}">↩ Reply</button>
          <button data-forward="${esc(m.id)}">↪ Forward</button>
          ${m.body ? `<button data-copy="${esc(m.id)}">⧉ Copy</button>` : ""}
          ${withinEdit ? `<button data-edit="${esc(m.id)}">✎ Edit</button>` : ""}
          ${mine ? `<button data-delete="${esc(m.id)}" class="danger">🗑 Delete for everyone</button>` : ""}
        </div>
      </div>` : "";

    const who = group && !mine
      ? `<div class="sender" style="color:hsl(${hueOf(m.sender_id)},75%,72%)">${esc(senderName(m.sender_id))}</div>` : "";
    const isHit = searchTerm && searchHits[searchIndex] === m.id;

    return `
      <div class="${cls} ${media ? "has-media" : ""} ${isHit ? "flash" : ""}" data-message="${esc(m.id)}">
        ${who}
        ${m.is_forwarded ? '<div class="forwarded">↪ Forwarded</div>' : ""}
        ${quote}
        ${media}
        ${m.body ? `<span class="msg-text">${highlight(m.body)}</span>` : ""}
        <span class="msg-meta">${m.edited_at ? "edited · " : ""}${esc(fmtTime(m.created_at))}${mine ? " " + ticksFor(m) : ""}</span>
        ${reactionRow}
        ${menu}
      </div>`;
  }

  function renderChatMessages({ stick = false } = {}) {
    const body = $("#chatBody");
    if (!body) return;
    const wasNearBottom = isNearBottom();

    if (!chatMessages.length) {
      body.innerHTML = `<div class="chat-date">${isGroup(activeConversation()) ? "No messages yet. Say hi to the group 👋" : "No messages yet. Say hello 👋"}</div>`;
      return;
    }

    let html = "";
    let lastDay = "";
    for (const m of chatMessages) {
      const label = dayLabel(m.created_at);
      if (label !== lastDay) {
        html += `<div class="chat-date">${esc(label)}</div>`;
        lastDay = label;
      }
      if (m.id === dividerBeforeId && dividerCount) {
        html += `<div class="unread-divider">${dividerCount} unread message${dividerCount > 1 ? "s" : ""}</div>`;
      }
      html += bubbleHTML(m);
    }
    body.innerHTML = html;

    if (stick || wasNearBottom) body.scrollTop = body.scrollHeight;
  }

  function renderReplyBar() {
    const bar = $("#replyBar");
    if (!bar) return;
    if (editingId) {
      bar.hidden = false;
      bar.innerHTML = `<div><b>Editing message</b><span>Change it, then press send</span></div><button type="button" data-cancel-compose aria-label="Cancel">×</button>`;
    } else if (replyTo) {
      bar.hidden = false;
      bar.innerHTML = `<div><b>Replying to ${esc(senderName(replyTo.sender_id))}</b><span>${esc(bodyOf(replyTo).slice(0, 90))}</span></div><button type="button" data-cancel-compose aria-label="Cancel">×</button>`;
    } else {
      bar.hidden = true;
      bar.innerHTML = "";
    }
    updateSendMode();
  }

  function cancelReplyOrEdit() {
    replyTo = null;
    if (editingId) {
      editingId = null;
      const area = $("#chatForm textarea");
      if (area) { area.value = ""; area.style.height = "auto"; }
    }
    renderReplyBar();
  }

  /* ---------- search in chat ---------- */

  function runChatSearch() {
    searchHits = searchTerm
      ? chatMessages.filter(m => !m.deleted_at && m.body && m.body.toLowerCase().includes(searchTerm.toLowerCase())).map(m => m.id)
      : [];
    searchIndex = searchHits.length ? searchHits.length - 1 : -1;
    renderChatMessages();
    updateSearchCount();
    jumpToHit();
  }

  function updateSearchCount() {
    const el = $("#chatSearchCount");
    if (el) el.textContent = searchTerm ? (searchHits.length ? `${searchIndex + 1}/${searchHits.length}` : "0") : "";
  }

  function jumpToHit() {
    const id = searchHits[searchIndex];
    if (!id) return;
    $(`#chatBody [data-message="${CSS.escape(id)}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
  }

  function stepSearch(step) {
    if (!searchHits.length) return;
    searchIndex = (searchIndex + step + searchHits.length) % searchHits.length;
    renderChatMessages();
    updateSearchCount();
    jumpToHit();
  }

  function toggleSearch(open) {
    searchOpen = open;
    if (!open) { searchTerm = ""; searchHits = []; searchIndex = -1; renderChatMessages(); }
    const bar = $("#chatSearchBar");
    if (bar) bar.hidden = !open;
    if (open) $("#chatSearchInput")?.focus();
  }

  /* ---------- opening and closing chats ---------- */

  async function loadGroupMembers(id) {
    try {
      groupMembers.set(id, await API.messages.members(id));
      if (activeConversationId === id) { renderChatMessages(); updateChatHeader(); }
    } catch (error) {
      console.error("Group members:", error);
    }
  }

  async function openConversation(id) {
    const c = conversations.find(x => x.conversation_id === id);
    const unread = c?.unread_count || 0;

    room?.leave();
    room = null;
    stopRecording(true);
    activeConversationId = id;
    chatMessages = [];
    replyTo = null; editingId = null; openMenuId = null;
    chatAttachments = [];
    searchOpen = false; searchTerm = ""; searchHits = []; searchIndex = -1;
    dividerBeforeId = null; dividerCount = 0;
    typingIds = new Set(); onlineIds = []; newBelow = 0;
    renderConversationList();
    renderChatPanel();

    if (isGroup(c)) loadGroupMembers(id);
    else if (c?.other_user_id) {
      API.messages.lastSeen(c.other_user_id).then(iso => {
        lastSeenMap.set(c.other_user_id, iso || null);
        updateChatHeader();
      }).catch(() => {});
    }

    try {
      const loaded = await API.messages.list(id);
      if (activeConversationId !== id) return;
      chatMessages = loaded;

      // Mark where the unread messages start (like the "N unread messages" line in WhatsApp).
      if (unread) {
        const theirs = loaded.filter(m => m.sender_id !== me()?.id && !m.deleted_at && m.message_type !== "system");
        const first = theirs[Math.max(0, theirs.length - unread)];
        if (first) { dividerBeforeId = first.id; dividerCount = unread; }
      }
      renderChatMessages({ stick: true });

      API.messages.markRead(id).then(() => {
        const row = conversations.find(x => x.conversation_id === id);
        if (row) row.unread_count = 0;
        renderConversationList();
        setUnreadBadge();
      }).catch(() => {});

      room = await API.messages.room(id, {
        onTyping: (userId, typing) => {
          clearTimeout(typingTimers.get(userId));
          if (typing) {
            typingIds.add(userId);
            typingTimers.set(userId, setTimeout(() => { typingIds.delete(userId); updateChatHeader(); }, 4000));
          } else {
            typingIds.delete(userId);
          }
          updateChatHeader();
        },
        onPresence: (ids) => { onlineIds = ids; updateChatHeader(); }
      });
      if (activeConversationId !== id) room.leave();
    } catch (error) {
      toast(error.message);
    }
  }

  function closeConversation() {
    room?.leave();
    room = null;
    stopRecording(true);
    activeConversationId = null;
    chatMessages = [];
    chatAttachments = [];
    searchOpen = false; searchTerm = "";
    cancelReplyOrEdit();
    renderConversationList();
    renderChatPanel();
  }

  async function startChatWith(userId) {
    if (needSignIn("Sign in to send messages.")) return;
    try {
      const id = await API.messages.start(userId);
      await loadConversations();
      App.navigate("messages");
      await openConversation(id);
    } catch (error) {
      toast(error.message);
    }
  }

  /* ---------- live updates ---------- */

  function mergeMessage(row) {
    const index = chatMessages.findIndex(m => m.id === row.id);
    if (index === -1) return false;
    const old = chatMessages[index];
    chatMessages[index] = {
      ...old, ...row,
      attachments: row.deleted_at ? [] : (row.attachments || old.attachments),
      reactions: row.deleted_at ? [] : (row.reactions || old.reactions)
    };
    return true;
  }

  function onMessageChange(payload) {
    const row = payload.new;

    if (payload.eventType === "INSERT" && row && row.conversation_id === activeConversationId) {
      if (!chatMessages.some(m => m.id === row.id)) {
        const wasNear = isNearBottom();
        chatMessages.push({ ...row, attachments: [], reactions: [] });
        renderChatMessages();
        if (row.message_type === "media") {
          API.messages.get(row.id).then(full => {
            if (full && mergeMessage(full)) renderChatMessages();
          }).catch(() => {});
        }
        if (row.message_type === "system" && isGroup(activeConversation())) loadGroupMembers(activeConversationId);
        if (row.sender_id !== me()?.id) {
          API.messages.markRead(row.conversation_id).catch(() => {});
          if (!wasNear) {
            newBelow += 1;
            const count = $("#scrollDownCount");
            if (count) count.textContent = newBelow;
            $("#scrollDown")?.removeAttribute("hidden");
          }
        }
      }
    } else if (payload.eventType === "UPDATE" && row && row.conversation_id === activeConversationId) {
      if (mergeMessage(row)) renderChatMessages();
    }
    if (row && row.sender_id !== me()?.id) {
      lastDeliveredCall = 0;           // a message reached this device: say so
    }
    loadConversations();
  }

  function onReactionChange(payload) {
    const row = payload.new?.message_id ? payload.new : payload.old;
    if (!row?.message_id) return;
    const message = chatMessages.find(m => m.id === row.message_id);
    if (!message) return;

    message.reactions = (message.reactions || []).filter(r => r.user_id !== row.user_id);
    if (payload.eventType !== "DELETE" && payload.new?.emoji) {
      message.reactions.push({ message_id: row.message_id, user_id: payload.new.user_id, emoji: payload.new.emoji });
    }
    renderChatMessages();
  }

  function onMemberChange(payload) {
    const row = payload.new;
    if (!row || row.user_id === me()?.id) return;     // someone else read / received messages: refresh the ticks
    loadConversations();
  }

  function resetMessaging() {
    unsubscribeChat?.();
    unsubscribeChat = null;
    room?.leave();
    room = null;
    clearInterval(inboxTimer);
    clearInterval(lastSeenTimer);
    stopRecording(true);
    conversations = [];
    chatMessages = [];
    activeConversationId = null;
    replyTo = null; editingId = null; openMenuId = null;
    chatAttachments = [];
    showArchived = false;
    renderConversationList();
    renderChatPanel();
    setUnreadBadge();
  }

  function startMessaging() {
    const userId = me()?.id || null;
    if (userId === messagingUserId) return;
    messagingUserId = userId;

    resetMessaging();
    if (!userId) return;

    unsubscribeChat = API.messages.subscribe({
      onMessage: onMessageChange,
      onReaction: onReactionChange,
      onMember: onMemberChange
    });
    loadConversations();
    API.messages.markDelivered().catch(() => {});

    // "last seen": tell the server you are around (only shared with people you chat with)
    API.messages.touchLastSeen().catch(() => {});
    lastSeenTimer = setInterval(() => {
      if (me() && !document.hidden) API.messages.touchLastSeen().catch(() => {});
    }, 120000);

    // Safety net in case the live connection drops.
    inboxTimer = setInterval(() => {
      if (me() && !document.hidden) loadConversations();
    }, 30000);
  }

  /* ---------- sending ---------- */

  function renderAttachTray() {
    const tray = $("#attachTray");
    chatPreviewUrls.splice(0).forEach(url => URL.revokeObjectURL(url));
    if (!tray) return;
    tray.hidden = !chatAttachments.length;
    tray.innerHTML = chatAttachments.map((file, index) => {
      const url = URL.createObjectURL(file);
      chatPreviewUrls.push(url);
      const media = file.type.startsWith("video/") ? `<video src="${url}" muted playsinline></video>` : `<img src="${url}" alt="">`;
      return `<div class="attach-tile">${media}<button type="button" data-remove-attach="${index}" aria-label="Remove">×</button></div>`;
    }).join("") + (chatAttachments.length ? `<small class="field-note" style="align-self:center">Type a caption below, then send.</small>` : "");
    updateSendMode();
  }

  function addChatFiles(fileList) {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm"];
    for (const file of Array.from(fileList || [])) {
      if (!allowed.includes(file.type)) { toast(`“${file.name}” isn't supported.`); continue; }
      if (file.size > 25 * 1024 * 1024) { toast(`“${file.name}” is over 25 MB.`); continue; }
      if (chatAttachments.length >= 5) { toast("You can send up to 5 files at once."); break; }
      chatAttachments.push(file);
    }
    renderAttachTray();
  }

  function openMedia(messageId) {
    const m = chatMessages.find(x => x.id === messageId);
    const att = m?.attachments?.[0];
    if (!att?.url) return;
    const modal = makeModal("mediaModal", `
      <div class="media-view"><img src="${esc(att.url)}" alt="Photo"></div>
      ${m.body ? `<p>${esc(m.body)}</p>` : ""}
      <button class="primary-button full-button" id="mediaSave">Save photo</button>`);
    modal.classList.add("open");
    $("#mediaSave").addEventListener("click", async () => {
      try {
        const response = await fetch(att.url);
        saveBlob(await response.blob(), `pixora-chat.${extensionFor(att.mime_type)}`);
      } catch (_) {
        window.open(att.url, "_blank", "noopener");
      }
    });
  }

  async function submitChat(formEl) {
    const area = formEl.querySelector("textarea");
    const button = formEl.querySelector("#sendBtn");
    const conversationId = activeConversationId;
    const text = area.value;
    if (!conversationId || (!text.trim() && !chatAttachments.length)) return;

    button.disabled = true;
    try {
      room?.sendTyping(false);

      if (editingId) {
        const updated = await API.messages.edit(editingId, text);
        mergeMessage(updated);
        editingId = null;
      } else if (chatAttachments.length) {
        const files = chatAttachments.slice();
        chatAttachments = [];
        renderAttachTray();
        toast(files.length > 1 ? "Sending photos..." : "Sending...");

        for (const [index, file] of files.entries()) {
          const sent = await API.messages.sendMedia(conversationId, file, index === 0 ? text : "", index === 0 ? (replyTo?.id || null) : null);
          if (sent && conversationId === activeConversationId && !chatMessages.some(m => m.id === sent.id)) {
            chatMessages.push(sent);
            renderChatMessages({ stick: true });
          }
        }
        replyTo = null;
      } else {
        const sent = await API.messages.send(conversationId, text, replyTo?.id || null);
        if (conversationId === activeConversationId && !chatMessages.some(m => m.id === sent.id)) {
          chatMessages.push(sent);
        }
        replyTo = null;
      }

      area.value = "";
      area.style.height = "auto";
      renderReplyBar();
      renderChatMessages({ stick: true });
      loadConversations();
    } catch (error) {
      toast(error.message);
    } finally {
      button.disabled = false;
      area.focus();
      updateSendMode();
    }
  }

  /* ---------- voice notes ---------- */

  async function startRecording() {
    if (recorder) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      toast("Voice notes aren't supported in this browser.");
      return;
    }
    try {
      recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (_) {
      toast("Allow microphone access to record a voice note.");
      return;
    }

    const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"]
      .find(type => MediaRecorder.isTypeSupported?.(type)) || "";
    recorder = new MediaRecorder(recStream, mime ? { mimeType: mime } : undefined);
    recChunks = [];
    recCancelled = false;
    recStart = Date.now();
    recorder.ondataavailable = event => { if (event.data?.size) recChunks.push(event.data); };
    recorder.onstop = finishRecording;
    recorder.start(250);

    const bar = $("#recBar");
    if (bar) bar.hidden = false;
    $("#chatForm")?.setAttribute("hidden", "");
    recTimer = setInterval(() => {
      const seconds = (Date.now() - recStart) / 1000;
      const label = $("#recTime");
      if (label) label.textContent = fmtClock(seconds);
      if (seconds >= 300) stopRecording(false);          // 5 minute limit
    }, 250);
  }

  function stopRecording(cancel) {
    clearInterval(recTimer);
    if (!recorder) return;
    recCancelled = cancel;
    try {
      if (recorder.state !== "inactive") recorder.stop();
      else finishRecording();
    } catch (_) {
      finishRecording();
    }
  }

  async function finishRecording() {
    const finishedRecorder = recorder;
    const cancelled = recCancelled;
    const seconds = (Date.now() - recStart) / 1000;
    recStream?.getTracks().forEach(track => track.stop());
    recStream = null;
    recorder = null;

    const bar = $("#recBar");
    if (bar) bar.hidden = true;
    $("#chatForm")?.removeAttribute("hidden");
    if (cancelled || !finishedRecorder) return;

    if (seconds < 1) { toast("Hold on a little longer to record."); return; }
    const conversationId = activeConversationId;
    if (!conversationId) return;

    const blob = new Blob(recChunks, { type: finishedRecorder.mimeType || "audio/webm" });
    try {
      toast("Sending voice note...");
      const sent = await API.messages.sendMedia(conversationId, blob, "", replyTo?.id || null, { duration: seconds });
      replyTo = null;
      renderReplyBar();
      if (sent && conversationId === activeConversationId && !chatMessages.some(m => m.id === sent.id)) {
        chatMessages.push(sent);
        renderChatMessages({ stick: true });
      }
      loadConversations();
    } catch (error) {
      toast(error.message);
    }
  }

  function updateVoiceUI() {
    const row = $(`#chatBody [data-voice="${CSS.escape(voice.id || "")}"]`);
    if (!row || !voice.audio) return;
    const play = row.querySelector(".voice-play");
    if (play) play.textContent = voice.audio.paused ? "▶" : "⏸";
    const bar = row.querySelector(".voice-bar i");
    if (bar && voice.audio.duration) bar.style.width = `${(voice.audio.currentTime / voice.audio.duration) * 100}%`;
    const time = row.querySelector(".voice-time");
    if (time) time.textContent = fmtClock(voice.audio.paused && !voice.audio.currentTime ? (voice.audio.duration || 0) : voice.audio.currentTime);
  }

  function togglePlay(messageId) {
    const m = chatMessages.find(x => x.id === messageId);
    const att = m?.attachments?.[0];
    if (!att?.url || !voice.audio) return;

    if (voice.id === messageId) {
      if (voice.audio.paused) voice.audio.play().catch(() => toast("Couldn't play that voice note."));
      else voice.audio.pause();
    } else {
      voice.audio.pause();
      const previous = voice.id;
      voice.id = messageId;
      voice.audio.src = att.url;
      voice.audio.play().catch(() => toast("Couldn't play that voice note."));
      if (previous) renderChatMessages();
    }
    updateVoiceUI();
  }

  if (voice.audio) {
    voice.audio.addEventListener("timeupdate", updateVoiceUI);
    voice.audio.addEventListener("pause", updateVoiceUI);
    voice.audio.addEventListener("play", updateVoiceUI);
    voice.audio.addEventListener("ended", () => {
      voice.audio.currentTime = 0;
      updateVoiceUI();
    });
  }

  /* ---------- message actions ---------- */

  async function reactTo(messageId, emoji) {
    const message = chatMessages.find(m => m.id === messageId);
    if (!message) return;
    const mine = (message.reactions || []).find(r => r.user_id === me()?.id);
    const next = mine?.emoji === emoji ? null : emoji;    // tap the same emoji again to remove it

    message.reactions = (message.reactions || []).filter(r => r.user_id !== me()?.id);
    if (next) message.reactions.push({ message_id: messageId, user_id: me().id, emoji: next });
    openMenuId = null;
    renderChatMessages();

    try {
      await API.messages.react(messageId, next);
    } catch (error) {
      toast(error.message);
      const fresh = await API.messages.list(activeConversationId).catch(() => null);
      if (fresh) { chatMessages = fresh; renderChatMessages(); }
    }
  }

  async function deleteForEveryone(messageId) {
    if (!window.confirm("Delete this message for everyone?")) return;
    try {
      const updated = await API.messages.remove(messageId);
      mergeMessage({ ...updated, reactions: [] });
      openMenuId = null;
      renderChatMessages();
      loadConversations();
    } catch (error) {
      toast(error.message);
    }
  }

  function startEdit(messageId) {
    const m = chatMessages.find(x => x.id === messageId);
    if (!m) return;
    editingId = messageId;
    replyTo = null;
    openMenuId = null;
    renderChatMessages();
    renderReplyBar();
    const area = $("#chatForm textarea");
    if (area) {
      area.value = m.body;
      area.style.height = "auto";
      area.style.height = Math.min(area.scrollHeight, 120) + "px";
      area.focus();
    }
  }

  function startReply(messageId) {
    const m = chatMessages.find(x => x.id === messageId);
    if (!m) return;
    replyTo = m;
    editingId = null;
    openMenuId = null;
    renderChatMessages();
    renderReplyBar();
    $("#chatForm textarea")?.focus();
  }

  async function copyMessage(messageId) {
    const m = chatMessages.find(x => x.id === messageId);
    openMenuId = null;
    renderChatMessages();
    if (!m?.body) return;
    try {
      await navigator.clipboard.writeText(m.body);
      toast("Copied.");
    } catch (_) {
      toast("Couldn't copy. Press and hold the text instead.");
    }
  }

  function openForward(messageId) {
    const m = chatMessages.find(x => x.id === messageId);
    if (!m || m.deleted_at) return;
    openMenuId = null;
    renderChatMessages();

    const chosen = new Set();
    const modal = makeModal("forwardModal", `
      <div class="eyebrow">FORWARD</div>
      <h2>Send to <span>chats.</span></h2>
      <p class="field-note" id="forwardNote">Pick up to 5 chats.</p>
      <div id="forwardList" style="max-height:44vh;overflow:auto;margin-top:10px">
        ${conversations.map(c => `
          <button type="button" class="person-row" data-forward-to="${esc(c.conversation_id)}">
            <span class="avatar ${isGroup(c) ? "is-group" : ""}">${avatarOf(c)}</span>
            <span style="flex:1"><b>${esc(conversationName(c))}</b><small>${isGroup(c) ? c.member_count + " members" : "@" + esc(c.username || "")}</small></span>
            <span class="tick-pick"></span>
          </button>`).join("") || '<p class="field-note">You have no chats yet.</p>'}
      </div>
      <button class="primary-button full-button" id="forwardGo" style="margin-top:16px" disabled>Forward</button>`);
    modal.classList.add("open");

    modal.addEventListener("click", async event => {
      const row = event.target.closest("[data-forward-to]");
      if (row) {
        const id = row.dataset.forwardTo;
        if (chosen.has(id)) chosen.delete(id);
        else if (chosen.size < 5) chosen.add(id);
        row.classList.toggle("picked", chosen.has(id));
        const go = $("#forwardGo");
        go.disabled = !chosen.size;
        go.textContent = chosen.size ? `Forward to ${chosen.size}` : "Forward";
        return;
      }
      if (!event.target.closest("#forwardGo")) return;

      const go = $("#forwardGo");
      go.disabled = true;
      go.textContent = "Sending...";
      try {
        const att = m.attachments?.[0];
        let blob = null;
        if (m.message_type === "media" && att?.url) blob = await (await fetch(att.url)).blob();

        for (const conversationId of chosen) {
          if (blob) await API.messages.sendMedia(conversationId, blob, m.body || "", null, { forwarded: true, duration: att.duration });
          else await API.messages.send(conversationId, m.body, null, { forwarded: true });
        }
        modal.classList.remove("open");
        toast(`Forwarded to ${chosen.size} ${chosen.size === 1 ? "chat" : "chats"}.`);
        loadConversations();
        if (chosen.has(activeConversationId)) openConversation(activeConversationId);
      } catch (error) {
        toast(error.message);
        go.disabled = false;
        go.textContent = "Forward";
      }
    });
  }

  /* ---------- chat menu (pin, archive, clear, mute, search, block, report) ---------- */

  function openChatMenu() {
    const c = activeConversation();
    if (!c) return;
    const group = isGroup(c);
    const blocked = !group && blockedIds.includes(c.other_user_id);

    const modal = makeModal("chatMenuModal", `
      <div class="eyebrow">${group ? "GROUP" : "CHAT"}</div>
      <h2>${esc(conversationName(c))}</h2>
      <div style="display:grid;gap:10px;margin-top:16px">
        <button class="outline-button" data-chat-menu="${group ? "info" : "profile"}">${group ? "Group info" : "View profile"}</button>
        <button class="outline-button" data-chat-menu="search">Search in chat</button>
        <button class="outline-button" data-chat-menu="mute">${c.is_muted ? "Unmute notifications" : "Mute notifications"}</button>
        <button class="outline-button" data-chat-menu="pin">${c.pinned_at ? "Unpin chat" : "Pin chat"}</button>
        <button class="outline-button" data-chat-menu="archive">${c.archived_at ? "Unarchive chat" : "Archive chat"}</button>
        <button class="outline-button" data-chat-menu="clear">Clear chat</button>
        ${group ? '<button class="outline-button" data-chat-menu="leave">Leave group</button>'
          : `<button class="outline-button" data-chat-menu="block">${blocked ? "Unblock" : "Block"}</button>
             <button class="outline-button" data-chat-menu="report">Report</button>`}
      </div>`);
    modal.classList.add("open");

    modal.addEventListener("click", async event => {
      const item = event.target.closest("[data-chat-menu]");
      if (!item) return;
      modal.classList.remove("open");
      const action = item.dataset.chatMenu;

      try {
        if (action === "profile") openUserProfile(c.other_user_id);
        if (action === "info") openGroupInfo(c.conversation_id);
        if (action === "search") toggleSearch(true);
        if (action === "mute") {
          await API.messages.setMuted(c.conversation_id, !c.is_muted);
          c.is_muted = !c.is_muted;
          renderConversationList(); setUnreadBadge();
          toast(c.is_muted ? "Chat muted." : "Chat unmuted.");
        }
        if (action === "pin") {
          const wasPinned = Boolean(c.pinned_at);
          await API.messages.setState(c.conversation_id, { pinned: !wasPinned });
          await loadConversations();
          toast(wasPinned ? "Chat unpinned." : "Chat pinned.");
        }
        if (action === "archive") {
          const archivedNow = !c.archived_at;
          await API.messages.setState(c.conversation_id, { archived: archivedNow });
          closeConversation();
          await loadConversations();
          toast(archivedNow ? "Chat archived." : "Chat unarchived.");
        }
        if (action === "clear") {
          if (!window.confirm("Clear this chat? Only you won't see the old messages.")) return;
          await API.messages.setState(c.conversation_id, { clear: true });
          closeConversation();
          await loadConversations();
          toast("Chat cleared.");
        }
        if (action === "leave") {
          if (!window.confirm("Leave this group?")) return;
          await API.messages.leave(c.conversation_id);
          closeConversation();
          await loadConversations();
          toast("You left the group.");
        }
        if (action === "block") {
          if (blocked || window.confirm("Block this person? They won't be able to message you.")) {
            await setBlocked(c.other_user_id, !blocked);
          }
        }
        if (action === "report") openReport(null, c.other_user_id);
      } catch (error) {
        toast(error.message);
      }
    });
  }

  /* ---------- people picker (new message, new group, add to group) ---------- */

  function openPeoplePicker({ id, eyebrow, title, withName = false, multi = true, exclude = [], confirmText = "Done", onConfirm }) {
    const selected = new Map();
    const modal = makeModal(id, `
      <div class="eyebrow">${esc(eyebrow)}</div>
      <h2>${title}</h2>
      ${withName ? '<input id="pickerName" maxlength="60" placeholder="Group name" autocomplete="off" class="picker-input">' : ""}
      <div id="pickerChips" class="picker-chips"></div>
      <input id="pickerSearch" type="search" placeholder="Search people" autocomplete="off" class="picker-input">
      <div id="pickerResults"><p class="field-note">Type at least 2 letters.</p></div>
      ${multi ? `<button class="primary-button full-button" id="pickerGo" style="margin-top:16px" disabled>${esc(confirmText)}</button>` : ""}`);
    modal.classList.add("open");
    $("#pickerSearch").focus();

    const renderChips = () => {
      $("#pickerChips").innerHTML = [...selected.values()].map(p =>
        `<span class="tag-pill">${esc(nameOf(p))}<button type="button" data-unpick="${esc(p.id)}">×</button></span>`).join("");
      const go = $("#pickerGo");
      if (go) go.disabled = !selected.size;
    };

    let timer = null, token = 0;
    $("#pickerSearch").addEventListener("input", event => {
      clearTimeout(timer);
      const value = event.target.value;
      timer = setTimeout(async () => {
        const mine = ++token;
        const box = $("#pickerResults");
        if (value.trim().length < 2) { box.innerHTML = '<p class="field-note">Type at least 2 letters.</p>'; return; }
        try {
          const people = (await API.users.search(value)).filter(p => !exclude.includes(p.id));
          if (mine !== token) return;
          box.innerHTML = people.length
            ? people.map(p => `
                <button type="button" class="person-row ${selected.has(p.id) ? "picked" : ""}" data-pick="${esc(p.id)}">
                  <span class="avatar">${App.avatarInner(p)}</span>
                  <span style="flex:1"><b>${esc(nameOf(p))}</b><small>@${esc(p.username || "")}</small></span>
                  <span class="tick-pick"></span>
                </button>`).join("")
            : '<p class="field-note">No one found.</p>';
          box._people = people;
        } catch (error) {
          box.innerHTML = `<p class="field-note">${esc(error.message)}</p>`;
        }
      }, 300);
    });

    modal.addEventListener("click", async event => {
      const unpick = event.target.closest("[data-unpick]");
      if (unpick) {
        selected.delete(unpick.dataset.unpick);
        renderChips();
        $$("#pickerResults .person-row").forEach(r => r.classList.toggle("picked", selected.has(r.dataset.pick)));
        return;
      }

      const pick = event.target.closest("[data-pick]");
      if (pick) {
        const person = ($("#pickerResults")._people || []).find(p => p.id === pick.dataset.pick);
        if (!person) return;
        if (!multi) { modal.classList.remove("open"); onConfirm([person]); return; }
        if (selected.has(person.id)) selected.delete(person.id);
        else if (selected.size < 49) selected.set(person.id, person);
        pick.classList.toggle("picked", selected.has(person.id));
        renderChips();
        return;
      }

      if (event.target.closest("#pickerGo")) {
        const go = $("#pickerGo");
        go.disabled = true;
        try {
          const ok = await onConfirm([...selected.values()], $("#pickerName")?.value || "");
          if (ok !== false) modal.classList.remove("open");
        } finally {
          go.disabled = !selected.size;
        }
      }
    });
  }

  function openNewMessage() {
    if (needSignIn("Sign in to send messages.")) return;
    openPeoplePicker({
      id: "newMessageModal", eyebrow: "NEW MESSAGE", title: "Message <span>someone.</span>", multi: false,
      onConfirm: ([person]) => startChatWith(person.id)
    });
    const box = $("#newMessageModal .small-modal");
    const groupButton = document.createElement("button");
    groupButton.className = "outline-button";
    groupButton.style.margin = "4px 0 12px";
    groupButton.textContent = "👥 New group";
    groupButton.addEventListener("click", () => { $("#newMessageModal").classList.remove("open"); openNewGroup(); });
    box?.querySelector("h2")?.after(groupButton);
  }

  function openNewGroup() {
    if (needSignIn("Sign in to create a group.")) return;
    openPeoplePicker({
      id: "newGroupModal", eyebrow: "NEW GROUP", title: "Create a <span>group.</span>", withName: true,
      confirmText: "Create group",
      onConfirm: async (people, name) => {
        if (!name.trim()) { toast("Give your group a name."); return false; }
        try {
          const id = await API.messages.createGroup(name, people.map(p => p.id));
          await loadConversations();
          App.navigate("messages");
          await openConversation(id);
          toast("Group created.");
        } catch (error) {
          toast(error.message);
          return false;
        }
      }
    });
  }

  async function openGroupInfo(conversationId) {
    const c = conversations.find(x => x.conversation_id === conversationId);
    if (!c || !isGroup(c)) return;
    const amAdmin = c.my_role === "admin";

    const modal = makeModal("groupInfoModal", `
      <div class="eyebrow">GROUP</div>
      <h2 id="groupTitle">${esc(c.title)}</h2>
      ${amAdmin ? '<button class="link-button" data-group-rename>Rename group</button>' : ""}
      <h4 class="dl-heading">${c.member_count} members</h4>
      <div id="groupMemberList"><p class="field-note">Loading…</p></div>
      ${amAdmin ? '<button class="outline-button" data-group-add style="margin-top:12px;width:100%">＋ Add people</button>' : ""}
      <button class="outline-button" data-group-leave style="margin-top:10px;width:100%;color:#ff8a9c">Leave group</button>`);
    modal.classList.add("open");

    const draw = async () => {
      try {
        const members = await API.messages.members(conversationId);
        groupMembers.set(conversationId, members);
        $("#groupMemberList").innerHTML = members.map(mem => `
          <div class="person-row" style="cursor:default">
            <span class="avatar">${App.avatarInner(mem.profile || {})}</span>
            <span style="flex:1"><b>${esc(mem.user_id === me()?.id ? "You" : nameOf(mem.profile))}</b>
              <small>${mem.role === "admin" ? "Group admin" : "Member"}</small></span>
            ${amAdmin && mem.user_id !== me()?.id ? `
              ${mem.role === "admin" ? "" : `<button class="outline-button" data-make-admin="${esc(mem.user_id)}">Make admin</button>`}
              <button class="outline-button" data-remove-member="${esc(mem.user_id)}">Remove</button>` : ""}
          </div>`).join("");
      } catch (error) {
        $("#groupMemberList").innerHTML = `<p class="field-note">${esc(error.message)}</p>`;
      }
    };
    draw();

    modal.addEventListener("click", async event => {
      const target = event.target;
      try {
        if (target.closest("[data-group-rename]")) {
          const name = window.prompt("New group name:", c.title);
          if (!name || !name.trim()) return;
          await API.messages.rename(conversationId, name.trim());
          $("#groupTitle").textContent = name.trim();
          await loadConversations();
          toast("Group renamed.");
        }
        const make = target.closest("[data-make-admin]");
        if (make) { await API.messages.makeAdmin(conversationId, make.dataset.makeAdmin); toast("Made admin."); draw(); }
        const remove = target.closest("[data-remove-member]");
        if (remove && window.confirm("Remove this person from the group?")) {
          await API.messages.removeMember(conversationId, remove.dataset.removeMember);
          toast("Removed.");
          await loadConversations();
          draw();
        }
        if (target.closest("[data-group-add]")) {
          const existing = (groupMembers.get(conversationId) || []).map(m => m.user_id);
          modal.classList.remove("open");
          openPeoplePicker({
            id: "addMembersModal", eyebrow: "GROUP", title: "Add <span>people.</span>", exclude: existing, confirmText: "Add to group",
            onConfirm: async (people) => {
              try {
                await API.messages.addMembers(conversationId, people.map(p => p.id));
                await loadConversations();
                toast("Added.");
              } catch (error) { toast(error.message); return false; }
            }
          });
        }
        if (target.closest("[data-group-leave]") && window.confirm("Leave this group?")) {
          modal.classList.remove("open");
          await API.messages.leave(conversationId);
          closeConversation();
          await loadConversations();
          toast("You left the group.");
        }
      } catch (error) {
        toast(error.message);
      }
    });
  }

  /* =====================================================
     EVENTS
  ===================================================== */

  document.addEventListener("click", async event => {
    const t = event.target;

    const notif = t.closest("[data-notification]");
    if (notif) { openNotification(notif); return; }

    const openColl = t.closest("[data-open-collection]");
    if (openColl) { openCollectionId = openColl.dataset.openCollection; renderCollections(); return; }

    if (t.closest("#collBack")) { openCollectionId = null; renderCollections(); return; }

    if (t.closest("#collDelete")) {
      const collection = collections.find(c => c.id === openCollectionId);
      if (collection && window.confirm(`Delete “${collection.title}”? The posts themselves are not deleted.`)) {
        try {
          await API.collections.remove(collection.id);
          openCollectionId = null;
          toast("Collection deleted.");
          await loadCollections();
        } catch (error) {
          toast(error.message);
        }
      }
      return;
    }

    if (t.closest("#newCollection")) { openCreateCollection(); return; }

    const removeItem = t.closest("[data-remove-from-collection]");
    if (removeItem) {
      event.stopPropagation();
      try {
        await API.collections.removeItem(openCollectionId, removeItem.dataset.removeFromCollection);
        toast("Removed from collection.");
        await loadCollections();
      } catch (error) {
        toast(error.message);
      }
      return;
    }

    const follow = t.closest("[data-follow]");
    if (follow) { toggleFollow(follow.dataset.follow, follow); return; }

    const report = t.closest("[data-report]");
    if (report) { openReport(report.dataset.report); return; }

    if (t.closest("[data-signin]")) { App.openAuth(); return; }

    if (t.closest("[data-new-collection-for-post]")) {
      const postId = currentPreviewPostId();
      openCreateCollection(async created => {
        if (!postId) return;
        try {
          await API.collections.add(created.id, postId);
          toast("Added to your new collection.");
          await loadCollections();
          const post = App.findPost(postId);
          if (post) renderCollectionPicker(post);
        } catch (error) {
          toast(error.message);
        }
      });
      return;
    }

    const add = t.closest("[data-add-to-collection]");
    if (add) {
      const collectionId = $("#pickCollection")?.value;
      if (!collectionId) return;
      add.disabled = true;
      try {
        const result = await API.collections.add(collectionId, add.dataset.addToCollection);
        toast(result === "exists" ? "Already in that collection." : "Added to collection.");
        await loadCollections();
      } catch (error) {
        toast(error.message);
      } finally {
        add.disabled = false;
      }
      return;
    }

    const del = t.closest("[data-delete-comment]");
    if (del) {
      try {
        await API.comments.remove(del.dataset.deleteComment);
        loadComments(currentPreviewPostId());
      } catch (error) {
        toast(error.message);
      }
      return;
    }

    if (t.closest("#editProfile")) { openEditProfile(); return; }

    const userLink = t.closest("[data-user]");
    if (userLink) { openUserProfile(userLink.dataset.user); return; }

    const download = t.closest("[data-download]");
    if (download) { event.stopPropagation(); openDownload(download.dataset.download); return; }

    if (t.closest("[data-back]")) { App.navigate(prevPage || "home"); return; }

    const userMenu = t.closest("[data-user-menu]");
    if (userMenu) { openUserMenu(userMenu.dataset.userMenu); return; }

    if (t.closest("#manageBlocked")) { openBlockedList(); return; }

    const undo = t.closest("[data-undo]");
    if (undo) {
      const ok = undo.dataset.undo === "block"
        ? await setBlocked(undo.dataset.id, false)
        : await setMutedUser(undo.dataset.id, false);
      if (ok) openBlockedList();
      return;
    }

    const conversation = t.closest("[data-conversation]");
    if (conversation) { openConversation(conversation.dataset.conversation); return; }

    if (t.closest("#chatBack")) { closeConversation(); return; }
    if (t.closest("#chatMenuBtn")) { openChatMenu(); return; }
    if (t.closest("[data-new-message], #newMessage")) { openNewMessage(); return; }

    const startChat = t.closest("[data-start-chat]");
    if (startChat) {
      $("#newMessageModal")?.classList.remove("open");
      startChatWith(startChat.dataset.startChat);
      return;
    }

    const messageUser = t.closest("[data-message-user]");
    if (messageUser) {
      $("#previewModal")?.classList.remove("open");
      startChatWith(messageUser.dataset.messageUser);
      return;
    }

    // ----- inside an open chat -----
    const react = t.closest("[data-react]");
    if (react) { reactTo(react.dataset.id, react.dataset.react); return; }

    const reply = t.closest("[data-reply]");
    if (reply) { startReply(reply.dataset.reply); return; }

    const edit = t.closest("[data-edit]");
    if (edit) { startEdit(edit.dataset.edit); return; }

    const delMsg = t.closest("[data-delete]");
    if (delMsg) { deleteForEveryone(delMsg.dataset.delete); return; }

    const copy = t.closest("[data-copy]");
    if (copy) { copyMessage(copy.dataset.copy); return; }

    const jump = t.closest("[data-jump]");
    if (jump) {
      const target = $(`#chatBody [data-message="${CSS.escape(jump.dataset.jump)}"]`);
      if (target) {
        target.scrollIntoView({ block: "center", behavior: "smooth" });
        target.classList.add("flash");
        setTimeout(() => target.classList.remove("flash"), 1200);
      }
      return;
    }

    if (t.closest("[data-cancel-compose]")) { cancelReplyOrEdit(); return; }

    // attach menu: gallery / camera
    if (t.closest("#attachBtn")) { const menu = $("#attachMenu"); if (menu) menu.hidden = !menu.hidden; return; }
    if (t.closest("[data-attach-gallery]")) { $("#attachMenu").hidden = true; $("#chatFileInput")?.click(); return; }
    if (t.closest("[data-attach-camera]")) { $("#attachMenu").hidden = true; $("#chatCameraInput")?.click(); return; }

    // voice notes
    if (t.closest("#micBtn")) { startRecording(); return; }
    if (t.closest("[data-rec-cancel]")) { stopRecording(true); return; }
    if (t.closest("[data-rec-send]")) { stopRecording(false); return; }
    const play = t.closest("[data-play]");
    if (play) { togglePlay(play.dataset.play); return; }

    // forward, archived list, groups, header, search
    const forward = t.closest("[data-forward]");
    if (forward) { openForward(forward.dataset.forward); return; }
    if (t.closest("[data-archived-toggle]")) { showArchived = !showArchived; renderConversationList(); return; }
    if (t.closest("[data-chat-header]")) {
      const c = activeConversation();
      if (c) { if (isGroup(c)) openGroupInfo(c.conversation_id); else openUserProfile(c.other_user_id); }
      return;
    }
    const step = t.closest("[data-search-step]");
    if (step) { stepSearch(Number(step.dataset.searchStep)); return; }
    if (t.closest("[data-search-close]")) { toggleSearch(false); return; }

    const removeAttach = t.closest("[data-remove-attach]");
    if (removeAttach) { chatAttachments.splice(Number(removeAttach.dataset.removeAttach), 1); renderAttachTray(); return; }

    const openMediaBtn = t.closest("[data-open-media]");
    if (openMediaBtn) { openMedia(openMediaBtn.dataset.openMedia); return; }

    if (t.closest("#emojiBtn")) { const panel = $("#emojiPanel"); if (panel) panel.hidden = !panel.hidden; return; }

    const emoji = t.closest("[data-emoji]");
    if (emoji) {
      const area = $("#chatForm textarea");
      if (area) {
        const start = area.selectionStart ?? area.value.length;
        area.value = area.value.slice(0, start) + emoji.dataset.emoji + area.value.slice(area.selectionEnd ?? start);
        area.focus();
        area.dispatchEvent(new Event("input"));
      }
      return;
    }

    if (t.closest("#scrollDown")) {
      const body = $("#chatBody");
      if (body) body.scrollTo({ top: body.scrollHeight, behavior: "smooth" });
      newBelow = 0;
      return;
    }

    if ($("#attachMenu") && !$("#attachMenu").hidden && !t.closest("#attachMenu")) $("#attachMenu").hidden = true;

    // tapping a message opens its menu (react, reply, copy, edit, delete, forward)
    const bubble = t.closest("#chatBody [data-message]");
    if (bubble && !t.closest("a, .msg-menu, .quote")) {
      const id = bubble.dataset.message;
      const m = chatMessages.find(x => x.id === id);
      if (m && !m.deleted_at) {
        openMenuId = openMenuId === id ? null : id;
        renderChatMessages();
      }
      return;
    }
    if (openMenuId && !t.closest(".msg-menu")) { openMenuId = null; renderChatMessages(); }

    const tab = t.closest(".profile-tabs button");
    if (tab) { showProfileTab($$(".profile-tabs button").indexOf(tab)); }
  });

  document.addEventListener("submit", async event => {
    if (event.target.id === "chatForm") {
      event.preventDefault();
      submitChat(event.target);
      return;
    }

    if (event.target.id !== "commentForm") return;
    event.preventDefault();

    if (needSignIn("Sign in to comment.")) return;

    const formEl = event.target;
    const input = formEl.querySelector("input[name=body]");
    const postId = currentPreviewPostId();
    const button = formEl.querySelector("button");
    if (!postId || !input.value.trim()) return;

    button.disabled = true;
    try {
      await API.comments.add(postId, input.value);
      input.value = "";
      await loadComments(postId);
    } catch (error) {
      toast(error.message);
    } finally {
      button.disabled = false;
    }
  });

  document.addEventListener("input", event => {
    if (event.target.id === "conversationSearch") renderConversationList();
  });

  document.addEventListener("change", event => {
    if (event.target.id === "chatFileInput" || event.target.id === "chatCameraInput") {
      addChatFiles(event.target.files);
      event.target.value = "";
    }
  });

  window.addEventListener("pixora:preview", event => decoratePreview(event.detail.post));

  window.addEventListener("pixora:account", () => {
    openCollectionId = null;
    loadRelations();
    startMessaging();
    loadNotifications();
    loadCollections();
    if ($("#page-profile")?.classList.contains("active")) showProfileTab(profileTab);
  });

  window.addEventListener("pixora:navigate", event => {
    const page = event.detail?.page;
    if (page && page !== "user") prevPage = page;
    if (page === "notifications") loadNotifications();
    if (page === "collections") loadCollections();
    if (page === "messages") { startMessaging(); loadConversations(); renderChatPanel(); }
    if (page === "profile") showProfileTab(0);
  });

  /* ---------- start ---------- */

  installNotificationHeader();
  startNotificationPolling();
  setNotificationDot(0);
  if (me()) {
    loadRelations();
    loadNotifications();
    loadCollections();
    startMessaging();
  } else {
    renderNotifications();
    renderCollections();
    renderConversationList();
    renderChatPanel();
  }
})();
