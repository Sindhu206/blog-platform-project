import { useState, useEffect } from 'react';

const api = async (path, method = 'GET', body) => {
  const token = localStorage.getItem('token');
  const res = await fetch('/api' + path, { method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};
const date = d => new Date(d).toLocaleDateString();

function AuthForm({ mode, onDone }) {
  const [f, setF] = useState({ name: '', email: '', password: '' }), [err, setErr] = useState('');
  const submit = async () => {
    try { const d = await api(`/auth/${mode}`, 'POST', f); localStorage.setItem('token', d.token); onDone(d.user); }
    catch (e) { setErr(e.message); }
  };
  const set = k => e => setF({ ...f, [k]: e.target.value });
  return <div className="card"><h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
    {mode === 'register' && <input placeholder="Name" onChange={set('name')} />}
    <input placeholder="Email" onChange={set('email')} />
    <input type="password" placeholder="Password" onChange={set('password')} />
    <p className="err">{err}</p><button onClick={submit}>Submit</button></div>;
}

function Editor({ post, onDone }) {
  const [t, setT] = useState(post?.title || ''), [c, setC] = useState(post?.content || ''), [err, setErr] = useState('');
  const save = async () => {
    try { const d = await api(post ? `/posts/${post._id}` : '/posts', post ? 'PUT' : 'POST', { title: t, content: c }); onDone(d._id); }
    catch (e) { setErr(e.message); }
  };
  return <div className="card"><h2>{post ? 'Edit' : 'New'} post</h2>
    <input placeholder="Title" value={t} onChange={e => setT(e.target.value)} />
    <textarea rows="10" placeholder="Write something..." value={c} onChange={e => setC(e.target.value)} />
    <p className="err">{err}</p><button onClick={save}>Save</button></div>;
}

function PostView({ id, user, go }) {
  const [d, setD] = useState(null), [text, setText] = useState(''), [err, setErr] = useState('');
  const load = () => api(`/posts/${id}`).then(setD).catch(e => setErr(e.message));
  useEffect(() => { load(); }, [id]);
  if (!d) return <p className="err">{err || 'Loading...'}</p>;
  const { post, comments } = d;
  const remove = async () => { if (confirm('Delete this post?')) { await api(`/posts/${id}`, 'DELETE'); go('list'); } };
  const addComment = async () => {
    try { await api(`/posts/${id}/comments`, 'POST', { text }); setText(''); setErr(''); load(); } catch (e) { setErr(e.message); }
  };
  return <>
    <div className="card"><h2>{post.title}</h2>
      <div className="meta">by {post.author?.name} · {date(post.createdAt)}</div>
      <p style={{ whiteSpace: 'pre-wrap' }}>{post.content}</p>
      {user?.id === post.author?._id && <div className="row">
        <button onClick={() => go('edit', post)}>Edit</button><button className="del" onClick={remove}>Delete</button></div>}
    </div>
    <h3>Comments ({comments.length})</h3>
    {comments.map(c => <div className="card" key={c._id}>
      <div className="meta">{c.author?.name} · {date(c.createdAt)}</div><p>{c.text}</p>
      {user?.id === c.author?._id && <button className="del" onClick={async () => { await api(`/posts/${id}/comments/${c._id}`, 'DELETE'); load(); }}>Delete</button>}
    </div>)}
    {user ? <div className="card"><textarea rows="3" placeholder="Add a comment" value={text} onChange={e => setText(e.target.value)} />
      <p className="err">{err}</p><button onClick={addComment}>Comment</button></div>
      : <p className="meta">Log in to comment.</p>}
  </>;
}

function PostList({ go }) {
  const [d, setD] = useState({ posts: [], page: 1, pages: 1 });
  const load = p => api(`/posts?page=${p}`).then(setD);
  useEffect(() => { load(1); }, []);
  return <>{d.posts.map(p => <div className="card" key={p._id}>
      <h3 style={{ cursor: 'pointer' }} onClick={() => go('post', p._id)}>{p.title}</h3>
      <div className="meta">by {p.author?.name} · {date(p.createdAt)}</div>
      <p>{p.content.slice(0, 150)}{p.content.length > 150 && '...'}</p></div>)}
    {!d.posts.length && <p className="meta">No posts yet.</p>}
    <div className="row">{d.page > 1 && <button onClick={() => load(d.page - 1)}>Prev</button>}
      {d.page < d.pages && <button onClick={() => load(d.page + 1)}>Next</button>}</div></>;
}

export default function App() {
  const [user, setUser] = useState(null), [view, setView] = useState({ name: 'list' });
  const go = (name, arg) => setView({ name, arg });
  useEffect(() => { if (localStorage.getItem('token')) api('/auth/me').then(u => setUser({ id: u._id, name: u.name })).catch(() => localStorage.removeItem('token')); }, []);
  const authed = u => { setUser({ id: u.id, name: u.name }); go('list'); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); go('list'); };
  return <>
    <nav><b onClick={() => go('list')}>BlogSpace</b>
      {user ? <><span>Hi, {user.name}</span><button className="ghost" onClick={() => go('new')}>Write</button><button className="ghost" onClick={logout}>Logout</button></>
        : <><button className="ghost" onClick={() => go('login')}>Login</button><button className="ghost" onClick={() => go('register')}>Register</button></>}
    </nav>
    <div className="wrap">
      {view.name === 'list' && <PostList go={go} />}
      {view.name === 'post' && <PostView id={view.arg} user={user} go={go} />}
      {(view.name === 'login' || view.name === 'register') && <AuthForm mode={view.name} onDone={authed} />}
      {view.name === 'new' && (user ? <Editor onDone={id => go('post', id)} /> : <p>Please log in.</p>)}
      {view.name === 'edit' && <Editor post={view.arg} onDone={id => go('post', id)} />}
    </div>
  </>;
}
