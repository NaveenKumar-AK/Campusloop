import React, { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, Coins, FlaskConical, Laptop, Plus, Search, RotateCcw, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const categories = ['All', 'Books', 'Lab Tools', 'Calculators', 'Chargers', 'Other'];
const emptyForm = { title: '', category: 'Books', description: '', creditCost: 10 };

const ResourceSharingPage = () => {
  const { user, refreshUser } = useAuth();
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const loadItems = async () => {
    setLoading(true);
    try {
      const response = await API.get('/resources', { params: { category } });
      setItems(response.data.items);
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.message || 'Could not load resources.' });
    } finally { setLoading(false); }
  };

  useEffect(() => { loadItems(); }, [category]);

  const submitResource = async (event) => {
    event.preventDefault();
    try {
      await API.post('/resources', { ...form, creditCost: Number(form.creditCost) });
      setForm(emptyForm);
      setShowForm(false);
      setNotice({ type: 'success', text: 'Resource listed. You will earn credits when someone borrows it.' });
      loadItems();
    } catch (error) { setNotice({ type: 'error', text: error.response?.data?.message || 'Could not list resource.' }); }
  };

  const changeStatus = async (item) => {
    try {
      const action = item.borrower?.id === user?.id ? 'return' : 'borrow';
      const response = await API.post(`/resources/${item.id}/${action}`);
      setNotice({ type: 'success', text: response.data.message });
      await Promise.all([loadItems(), refreshUser()]);
    } catch (error) { setNotice({ type: 'error', text: error.response?.data?.message || 'Action failed.' }); }
  };

  const visibleItems = items.filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(query.toLowerCase()));

  return <div className="page-wrapper resource-page">
    <Link to="/dashboard" className="back-link"><ArrowLeft size={16} /> Back to Dashboard</Link>
    <header className="resource-hero">
      <div><span className="eyebrow">CAMPUS EXCHANGE</span><h1>Share what you have.<br /><span>Find what you need.</span></h1><p>Lend books and lab tools to earn credits, then spend them when you borrow from your campus community.</p></div>
      <div className="credit-balance"><Coins size={22} /><div><small>Your balance</small><strong>{user?.contributionCredits ?? 0}</strong><span>credits</span></div></div>
    </header>
    {notice && <div className={`resource-notice ${notice.type}`}>{notice.text}<button onClick={() => setNotice(null)} aria-label="Dismiss notification"><X size={16} /></button></div>}
    <div className="resource-toolbar"><div className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search books, tools, calculators..." /></div><button className="btn btn-primary" onClick={() => setShowForm(!showForm)}><Plus size={18} /> Lend an item</button></div>
    {showForm && <form className="glass-card resource-form" onSubmit={submitResource}><div className="form-heading"><div><span className="eyebrow">NEW LISTING</span><h2>Add a resource</h2></div><button type="button" className="icon-button" onClick={() => setShowForm(false)} aria-label="Close form"><X size={18} /></button></div><div className="form-grid"><label className="form-group"><span className="form-label">Item name</span><input className="form-input" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Engineering Mathematics textbook" /></label><label className="form-group"><span className="form-label">Category</span><select className="form-select" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.slice(1).map((option) => <option key={option}>{option}</option>)}</select></label><label className="form-group form-wide"><span className="form-label">Description</span><textarea className="form-input" required rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Condition, edition, pickup details..." /></label><label className="form-group"><span className="form-label">Borrowing cost</span><input className="form-input" type="number" min="1" max="100" required value={form.creditCost} onChange={(event) => setForm({ ...form, creditCost: event.target.value })} /></label></div><button className="btn btn-primary" type="submit">Publish listing</button></form>}
    <div className="category-tabs">{categories.map((option) => <button key={option} className={category === option ? 'active' : ''} onClick={() => setCategory(option)}>{option}</button>)}</div>
    <div className="section-heading"><div><span className="eyebrow">THE COMMUNITY SHELF</span><h2>Available resources</h2></div><span className="resource-count">{visibleItems.length} listings</span></div>
    {loading ? <div className="empty-state"><RotateCcw className="spin" /><p>Loading the community shelf...</p></div> : visibleItems.length === 0 ? <div className="empty-state"><BookOpen size={34} /><h3>No resources here yet</h3><p>Be the first to lend something useful to your campus.</p></div> : <div className="resource-grid">{visibleItems.map((item) => <article className="resource-card" key={item.id}><div className="resource-card-top"><span className={`resource-icon ${item.category === 'Lab Tools' ? 'lab' : 'book'}`}>{item.category === 'Lab Tools' ? <FlaskConical size={22} /> : item.category === 'Chargers' ? <Laptop size={22} /> : <BookOpen size={22} />}</span><span className={`availability ${item.status}`}>{item.status === 'available' ? 'Available' : 'Borrowed'}</span></div><span className="resource-category">{item.category}</span><h3>{item.title}</h3><p>{item.description}</p><div className="resource-owner"><span>Listed by <strong>{item.owner.name}</strong></span><span className="cost"><Coins size={15} /> {item.creditCost}</span></div>{item.owner.id === user?.id ? <span className="owner-note">Your listing</span> : item.status === 'borrowed' && item.borrower?.id === user?.id ? <button className="btn btn-secondary resource-action" onClick={() => changeStatus(item)}><RotateCcw size={16} /> Return item</button> : <button className="btn btn-primary resource-action" disabled={item.status !== 'available'} onClick={() => changeStatus(item)}>{item.status === 'available' ? 'Borrow this item' : 'Currently borrowed'}</button>}</article>)}</div>}
  </div>;
};

export default ResourceSharingPage;
