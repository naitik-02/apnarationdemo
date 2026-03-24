"use client"

import { useState, useEffect } from 'react';
import { Upload, Plus, Trash2, GripVertical, Eye, EyeOff, Save, Loader2 } from 'lucide-react';
import Loading from '@/components/loading';

const  Footer=()=> {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [section1, setSection1] = useState({
    isActive: true,
    logo: '',
    description: '',
    shortDescription: ''
  });
  const [section1Logo, setSection1Logo] = useState(null);
  const [section1LogoPreview, setSection1LogoPreview] = useState('');

  const [section2, setSection2] = useState({
    isActive: true,
    socials: []
  });

  const [section3, setSection3] = useState({
    isActive: true,
    categories: []
  });

  const [section4, setSection4] = useState({
    isActive: true,
    copyrightText: '',
    text2: '',
    appDownloads: []
  });
  const [appImages, setAppImages] = useState({});
  const [appImagePreviews, setAppImagePreviews] = useState({});

  useEffect(() => {
    fetchFooterData();
  }, []);

  const fetchFooterData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/Admin/cms/footer');
      const data = await res.json();
      
      if (data.data) {
        setSection1(data.data.section1 || section1);
        setSection1LogoPreview(data.data.section1?.logo || '');
        setSection2(data.data.section2 || section2);
        setSection3(data.data.section3 || section3);
        setSection4(data.data.section4 || section4);
        
        const previews = {};
        data.data.section4?.appDownloads?.forEach((app, i) => {
          if (app.image) previews[i] = app.image;
        });
        setAppImagePreviews(previews);
      }
    } catch (error) {
      console.error('Failed to fetch footer:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSection1LogoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSection1Logo(file);
      setSection1LogoPreview(URL.createObjectURL(file));
    }
  };

  const handleAppImageChange = (index, e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAppImages(prev => ({ ...prev, [index]: file }));
      setAppImagePreviews(prev => ({ ...prev, [index]: URL.createObjectURL(file) }));
    }
  };

  const addSocial = () => {
    setSection2(prev => ({
      ...prev,
      socials: [...prev.socials, { platform: '', url: '', isActive: true }]
    }));
  };

  const updateSocial = (index, field, value) => {
    setSection2(prev => ({
      ...prev,
      socials: prev.socials.map((s, i) => i === index ? { ...s, [field]: value } : s)
    }));
  };

  const removeSocial = (index) => {
    setSection2(prev => ({
      ...prev,
      socials: prev.socials.filter((_, i) => i !== index)
    }));
  };

  const addCategory = () => {
    setSection3(prev => ({
      ...prev,
      categories: [...prev.categories, { title: '', url: '', order: prev.categories.length, isActive: true }]
    }));
  };

  const updateCategory = (index, field, value) => {
    setSection3(prev => ({
      ...prev,
      categories: prev.categories.map((c, i) => i === index ? { ...c, [field]: value } : c)
    }));
  };

  const removeCategory = (index) => {
    setSection3(prev => ({
      ...prev,
      categories: prev.categories.filter((_, i) => i !== index)
    }));
  };

  const addAppDownload = () => {
    setSection4(prev => ({
      ...prev,
      appDownloads: [...prev.appDownloads, { platform: '', image: '', url: '', isActive: true }]
    }));
  };

  const updateAppDownload = (index, field, value) => {
    setSection4(prev => ({
      ...prev,
      appDownloads: prev.appDownloads.map((a, i) => i === index ? { ...a, [field]: value } : a)
    }));
  };

  const removeAppDownload = (index) => {
    setSection4(prev => ({
      ...prev,
      appDownloads: prev.appDownloads.filter((_, i) => i !== index)
    }));
    const newImages = { ...appImages };
    const newPreviews = { ...appImagePreviews };
    delete newImages[index];
    delete newPreviews[index];
    setAppImages(newImages);
    setAppImagePreviews(newPreviews);
  };

  const handlePublish = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const formData = new FormData();
      
      formData.append('section1', JSON.stringify(section1));
      if (section1Logo) formData.append('section1Logo', section1Logo);
      
      formData.append('section2', JSON.stringify(section2));
      formData.append('section3', JSON.stringify(section3));
      formData.append('section4', JSON.stringify(section4));
      
      Object.entries(appImages).forEach(([index, file]) => {
        formData.append(`appImage_${index}`, file);
      });

      const res = await fetch('/api/Admin/cms/footer', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ type: 'success', text: data.message });
        setTimeout(() => fetchFooterData(), 1000);
      } else {
        setMessage({ type: 'error', text: data.message });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to publish footer' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Loading/>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-2">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Footer CMS</h1>
        <button
          onClick={handlePublish}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          {saving ? 'Publishing...' : 'Publish Footer'}
        </button>
      </div>

      {message.text && (
        <div className={`p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {message.text}
        </div>
      )}

      {/* SECTION 1 - Logo & Description */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Section 1: Brand Identity</h2>
          <button
            onClick={() => setSection1(prev => ({ ...prev, isActive: !prev.isActive }))}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
          >
            {section1.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {section1.isActive ? 'Active' : 'Inactive'}
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Logo</label>
            <div className="flex items-center gap-4">
              {section1LogoPreview && (
                <img src={section1LogoPreview} alt="Logo" className="w-24 h-24 object-contain border rounded-lg" />
              )}
              <label className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors">
                <Upload className="w-4 h-4" />
                Upload Logo
                <input type="file" accept="image/*" onChange={handleSection1LogoChange} className="hidden" />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={section1.description}
              onChange={(e) => setSection1(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Full description of your brand..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Short Description</label>
            <input
              type="text"
              value={section1.shortDescription}
              onChange={(e) => setSection1(prev => ({ ...prev, shortDescription: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Brief tagline..."
            />
          </div>
        </div>
      </div>

      {/* SECTION 2 - Social Links */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Section 2: Social Links</h2>
          <button
            onClick={() => setSection2(prev => ({ ...prev, isActive: !prev.isActive }))}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
          >
            {section2.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {section2.isActive ? 'Active' : 'Inactive'}
          </button>
        </div>

        <div className="space-y-3">
          {section2.socials.map((social, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <GripVertical className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={social.platform}
                onChange={(e) => updateSocial(index, 'platform', e.target.value)}
                placeholder="Platform (e.g., Facebook)"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="url"
                value={social.url}
                onChange={(e) => updateSocial(index, 'url', e.target.value)}
                placeholder="https://..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={() => updateSocial(index, 'isActive', !social.isActive)}
                className={`p-2 rounded ${social.isActive ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-500'}`}
              >
                {social.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button onClick={() => removeSocial(index)} className="p-2 text-red-600 hover:bg-red-50 rounded">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button onClick={addSocial} className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium">
            <Plus className="w-5 h-5" /> Add Social Link
          </button>
        </div>
      </div>

      {/* SECTION 3 - Categories */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Section 3: Footer Categories</h2>
          <button
            onClick={() => setSection3(prev => ({ ...prev, isActive: !prev.isActive }))}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
          >
            {section3.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {section3.isActive ? 'Active' : 'Inactive'}
          </button>
        </div>

        <div className="space-y-3">
          {section3.categories.map((category, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <GripVertical className="w-5 h-5 text-gray-400" />
              <input
                type="number"
                value={category.order}
                onChange={(e) => updateCategory(index, 'order', parseInt(e.target.value))}
                placeholder="Order"
                className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="text"
                value={category.title}
                onChange={(e) => updateCategory(index, 'title', e.target.value)}
                placeholder="Category Title"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="url"
                value={category.url}
                onChange={(e) => updateCategory(index, 'url', e.target.value)}
                placeholder="/category-url"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={() => updateCategory(index, 'isActive', !category.isActive)}
                className={`p-2 rounded ${category.isActive ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-500'}`}
              >
                {category.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button onClick={() => removeCategory(index)} className="p-2 text-red-600 hover:bg-red-50 rounded">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button onClick={addCategory} className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium">
            <Plus className="w-5 h-5" /> Add Category
          </button>
        </div>
      </div>

      {/* SECTION 4 - Bottom Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Section 4: Bottom Section</h2>
          <button
            onClick={() => setSection4(prev => ({ ...prev, isActive: !prev.isActive }))}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
          >
            {section4.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {section4.isActive ? 'Active' : 'Inactive'}
          </button>
        </div>

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Copyright Text</label>
            <input
              type="text"
              value={section4.copyrightText}
              onChange={(e) => setSection4(prev => ({ ...prev, copyrightText: e.target.value }))}
              placeholder="© 2024 Company Name. All rights reserved."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Additional Text</label>
            <input
              type="text"
              value={section4.text2}
              onChange={(e) => setSection4(prev => ({ ...prev, text2: e.target.value }))}
              placeholder="Terms & Conditions | Privacy Policy"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-3">App Downloads</h3>
        <div className="space-y-4">
          {section4.appDownloads.map((app, index) => (
            <div key={index} className="p-4 bg-gray-50 rounded-lg space-y-3">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={app.platform}
                  onChange={(e) => updateAppDownload(index, 'platform', e.target.value)}
                  placeholder="Platform (e.g., Android, iOS)"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  onClick={() => updateAppDownload(index, 'isActive', !app.isActive)}
                  className={`p-2 rounded ${app.isActive ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-500'}`}
                >
                  {app.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button onClick={() => removeAppDownload(index)} className="p-2 text-red-600 hover:bg-red-50 rounded">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <input
                type="url"
                value={app.url}
                onChange={(e) => updateAppDownload(index, 'url', e.target.value)}
                placeholder="Store URL (e.g., https://play.google.com/...)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />

              <div className="flex items-center gap-4">
                {appImagePreviews[index] && (
                  <img src={appImagePreviews[index]} alt={app.platform} className="w-32 h-10 object-contain border rounded" />
                )}
                <label className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <Upload className="w-4 h-4" />
                  Upload Badge
                  <input type="file" accept="image/*" onChange={(e) => handleAppImageChange(index, e)} className="hidden" />
                </label>
              </div>
            </div>
          ))}
          <button onClick={addAppDownload} className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium">
            <Plus className="w-5 h-5" /> Add App Download
          </button>
        </div>
      </div>
    </div>
  );
}


export default Footer;