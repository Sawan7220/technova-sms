import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Tag, Folder, Edit, Copy, CheckCircle2, XCircle, MoreVertical, Trash2, X } from 'lucide-react';
import { feeApi } from '../../api/feeApi';
import { academicApi } from '../../api/academicApi';

export default function AdminFeeStructures() {
  const queryClient = useQueryClient();
  const [activeSubTab, setActiveSubTab] = useState<'CATEGORIES' | 'STRUCTURES'>('CATEGORIES');
  
  // Category Form State
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDesc, setCategoryDesc] = useState('');

  // Structure Form State
  const [showStructureModal, setShowStructureModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [structData, setStructData] = useState({ 
    name: '', 
    academicYear: '2026-2027', 
    semester: '1', 
    courseId: '', 
    departmentId: '',
    studentCategory: 'General',
    feeType: 'Regular'
  });
  const [structItems, setStructItems] = useState<{categoryId: string, amount: number, description: string}[]>([]);

  // Action Menus
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  // Queries
  const { data: categoriesData, isLoading: catLoading } = useQuery({
    queryKey: ['feeCategories'],
    queryFn: feeApi.getCategories
  });

  const { data: structuresData, isLoading: structLoading } = useQuery({
    queryKey: ['feeStructures'],
    queryFn: feeApi.getStructures
  });

  const { data: departmentsData } = useQuery({
    queryKey: ['departments'],
    queryFn: academicApi.getDepartments
  });

  const { data: coursesData } = useQuery({
    queryKey: ['courses', structData.departmentId],
    queryFn: () => academicApi.getCourses(structData.departmentId),
    enabled: !!structData.departmentId
  });

  const categories = categoriesData?.data || [];
  const structures = structuresData?.data || [];
  const departments = departmentsData?.data || [];
  const courses = coursesData?.data || [];

  // Mutations
  const createCategoryMut = useMutation({
    mutationFn: feeApi.createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feeCategories'] });
      setShowCategoryModal(false);
      setCategoryName('');
      setCategoryDesc('');
    }
  });

  const saveStructureMut = useMutation({
    mutationFn: (data: any) => isEditing ? feeApi.updateStructure(editingId!, data) : feeApi.createStructure(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feeStructures'] });
      closeStructureModal();
    }
  });

  const toggleStatusMut = useMutation({
    mutationFn: feeApi.toggleStructureStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feeStructures'] });
    }
  });

  const duplicateMut = useMutation({
    mutationFn: (id: string) => feeApi.duplicateStructure(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feeStructures'] });
    }
  });

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    createCategoryMut.mutate({ name: categoryName, description: categoryDesc });
  };

  const handleSaveStructure = (e: React.FormEvent) => {
    e.preventDefault();
    saveStructureMut.mutate({
      ...structData,
      semester: parseInt(structData.semester),
      feeItems: structItems
    });
  };

  const addStructItem = () => {
    if (categories.length === 0) return;
    setStructItems([...structItems, { categoryId: categories[0].id, amount: 0, description: '' }]);
  };

  const openEditModal = (s: any) => {
    setIsEditing(true);
    setEditingId(s.id);
    setStructData({
      name: s.name,
      academicYear: s.academicYear,
      semester: s.semester.toString(),
      courseId: s.courseId,
      departmentId: s.departmentId,
      studentCategory: s.studentCategory || 'General',
      feeType: s.feeType || 'Regular'
    });
    setStructItems(s.feeItems.map((item: any) => ({
      categoryId: item.categoryId,
      amount: item.amount,
      description: item.description || ''
    })));
    setShowStructureModal(true);
    setActiveMenu(null);
  };

  const closeStructureModal = () => {
    setShowStructureModal(false);
    setIsEditing(false);
    setEditingId(null);
    setStructData({ 
      name: '', academicYear: '2026-2027', semester: '1', courseId: '', departmentId: '', studentCategory: 'General', feeType: 'Regular' 
    });
    setStructItems([]);
  };

  const toggleMenu = (id: string) => {
    if (activeMenu === id) setActiveMenu(null);
    else setActiveMenu(id);
  };

  return (
    <div className="space-y-6">
      {/* Subtab Buttons */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveSubTab('CATEGORIES')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border flex items-center gap-1.5 ${
            activeSubTab === 'CATEGORIES' 
              ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Tag className="w-3.5 h-3.5" /> Fee Categories
        </button>
        <button
          onClick={() => setActiveSubTab('STRUCTURES')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border flex items-center gap-1.5 ${
            activeSubTab === 'STRUCTURES' 
              ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Folder className="w-3.5 h-3.5" /> Fee Structures
        </button>
      </div>

      {activeSubTab === 'CATEGORIES' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Fee Head Categories ({categories.length})</h3>
            <button 
              onClick={() => setShowCategoryModal(true)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-all shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> New Category
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {catLoading ? (
              <div className="col-span-3 text-center py-8 text-xs font-semibold text-slate-500">Loading categories...</div>
            ) : categories.length === 0 ? (
              <div className="col-span-3 text-center py-8 bg-white border border-slate-200 rounded-xl text-xs text-slate-500 italic">
                No fee categories defined yet.
              </div>
            ) : (
              categories.map((c: any) => (
                <div key={c.id} className="bg-white border border-slate-200/80 hover:border-blue-300 p-4 rounded-xl shadow-xs transition-all">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Tag className="w-3.5 h-3.5 text-blue-600" />
                    <h4 className="font-semibold text-slate-900 text-xs">{c.name}</h4>
                  </div>
                  <p className="text-[11px] text-slate-500">{c.description || 'General fee classification item.'}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'STRUCTURES' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Academic Fee Structures ({structures.length})</h3>
              <p className="text-[11px] text-slate-500">Defined multi-item templates for billing by department, quota, and semester.</p>
            </div>
            <button 
              onClick={() => {
                setStructData(prev => ({...prev, departmentId: departments[0]?.id || ''}));
                setShowStructureModal(true);
              }}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-all shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> New Structure
            </button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {structLoading ? (
              <div className="col-span-2 text-center py-8 text-xs font-semibold text-slate-500">Loading fee structures...</div>
            ) : structures.length === 0 ? (
              <div className="col-span-2 text-center py-8 bg-white border border-slate-200 rounded-xl text-xs text-slate-500 italic">
                No fee structures registered yet.
              </div>
            ) : (
              structures.map((s: any) => (
                <div key={s.id} className="bg-white border border-slate-200/80 hover:border-blue-300 p-5 rounded-xl shadow-xs relative transition-all">
                  <div className="flex justify-between items-start mb-3 pb-3 border-b border-slate-100">
                    <div>
                      <h4 className="font-semibold text-slate-900 text-sm">{s.name}</h4>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        <span className="px-1.5 py-0.5 bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-semibold rounded-md">
                          AY {s.academicYear} | Sem {s.semester}
                        </span>
                        {s.studentCategory && (
                          <span className="px-1.5 py-0.5 bg-purple-50 border border-purple-200 text-purple-700 text-[10px] font-semibold rounded-md">
                            {s.studentCategory}
                          </span>
                        )}
                        {s.feeType && (
                          <span className="px-1.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold rounded-md">
                            {s.feeType}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-md border ${
                        s.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}>
                        {s.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                      
                      <div className="relative">
                        <button 
                          onClick={() => toggleMenu(s.id)}
                          className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors"
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </button>
                        {activeMenu === s.id && (
                          <div className="absolute right-0 top-full mt-1 w-32 bg-white border border-slate-200 rounded-lg shadow-lg z-20 py-1 overflow-hidden">
                            <button 
                              onClick={() => openEditModal(s)}
                              className="w-full text-left px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
                            >
                              <Edit className="w-3 h-3 text-blue-600" /> Edit
                            </button>
                            <button 
                              onClick={() => {
                                duplicateMut.mutate(s.id);
                                setActiveMenu(null);
                              }}
                              className="w-full text-left px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
                            >
                              <Copy className="w-3 h-3 text-purple-600" /> Duplicate
                            </button>
                            <button 
                              onClick={() => {
                                toggleStatusMut.mutate(s.id);
                                setActiveMenu(null);
                              }}
                              className={`w-full text-left px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 ${s.isActive ? 'text-rose-700 hover:bg-rose-50' : 'text-emerald-700 hover:bg-emerald-50'}`}
                            >
                              {s.isActive ? <XCircle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />} 
                              {s.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-1.5 text-xs">
                    <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Fee Components:</p>
                    {s.feeItems?.map((item: any) => (
                      <div key={item.id} className="flex justify-between items-center text-xs">
                        <span className="text-slate-700 font-medium">{item.category?.name || 'Item'}</span>
                        <span className="font-mono font-semibold text-slate-900">₹{item.amount?.toLocaleString()}</span>
                      </div>
                    ))}
                    <div className="flex justify-between items-center text-xs font-semibold pt-2 border-t border-slate-100 mt-2">
                      <span className="text-slate-700 uppercase">Total Structure Fee</span>
                      <span className="text-blue-700 font-mono text-base font-bold">
                        ₹{s.feeItems?.reduce((acc: number, item: any) => acc + item.amount, 0).toLocaleString() || 0}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* CATEGORY MODAL */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-sm shadow-xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-blue-600" /> Create Fee Category
              </h2>
              <button onClick={() => setShowCategoryModal(false)} className="p-1 rounded-md text-slate-400 hover:text-slate-700 border border-slate-200 bg-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <form onSubmit={handleCreateCategory} className="p-5 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1">Category Name *</label>
                <input required type="text" value={categoryName} onChange={e => setCategoryName(e.target.value)} placeholder="e.g. Laboratory Fee" className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1">Description (Optional)</label>
                <input type="text" value={categoryDesc} onChange={e => setCategoryDesc(e.target.value)} placeholder="Covers equipment and consumables" className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 mt-4">
                <button type="button" onClick={() => setShowCategoryModal(false)} className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-all">Cancel</button>
                <button type="submit" disabled={createCategoryMut.isPending} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-all shadow-sm flex items-center gap-1">
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STRUCTURE MODAL */}
      {showStructureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Folder className="w-3.5 h-3.5 text-blue-600" /> {isEditing ? 'Edit Fee Structure' : 'Create Fee Structure'}
              </h2>
              <button onClick={closeStructureModal} className="p-1 rounded-md text-slate-400 hover:text-slate-700 border border-slate-200 bg-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <form onSubmit={handleSaveStructure} className="p-5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1">Structure Name *</label>
                  <input required type="text" value={structData.name} onChange={e => setStructData({...structData, name: e.target.value})} placeholder="e.g. BTech CSE 1st Year (General Regular)" className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1">Academic Year *</label>
                  <input required type="text" value={structData.academicYear} onChange={e => setStructData({...structData, academicYear: e.target.value})} placeholder="2026-2027" className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1">Semester *</label>
                  <input required type="number" min="1" max="10" value={structData.semester} onChange={e => setStructData({...structData, semester: e.target.value})} className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1">Department *</label>
                  <select required value={structData.departmentId} onChange={e => setStructData({...structData, departmentId: e.target.value})} className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                    <option value="">Select Department</option>
                    {departments.map((d: any) => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1">Course *</label>
                  <select required value={structData.courseId} onChange={e => setStructData({...structData, courseId: e.target.value})} className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50" disabled={!structData.departmentId}>
                    <option value="">Select Course</option>
                    {courses.map((c: any) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1">Student Category</label>
                  <input type="text" value={structData.studentCategory} onChange={e => setStructData({...structData, studentCategory: e.target.value})} placeholder="General" className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1">Fee Type</label>
                  <input type="text" value={structData.feeType} onChange={e => setStructData({...structData, feeType: e.target.value})} placeholder="Regular" className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
              </div>
              
              <div className="pt-3 border-t border-slate-100">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">Fee Breakdown Items</h3>
                  <button type="button" onClick={addStructItem} className="px-2.5 py-1 bg-white hover:bg-slate-50 text-blue-600 rounded-md border border-blue-200 text-xs font-semibold flex items-center gap-1 shadow-2xs">
                    <Plus className="w-3 h-3" /> Add Item
                  </button>
                </div>
                
                <div className="space-y-2">
                  {structItems.map((item, idx) => (
                    <div key={idx} className="flex gap-2 items-center bg-slate-50/80 p-2.5 rounded-lg border border-slate-200">
                      <div className="flex-1">
                        <select 
                          value={item.categoryId}
                          onChange={(e) => {
                            const newItems = [...structItems];
                            newItems[idx].categoryId = e.target.value;
                            setStructItems(newItems);
                          }}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500"
                        >
                          {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                      <div className="w-32">
                        <input 
                          type="number" min="0" required
                          value={item.amount}
                          onChange={(e) => {
                            const newItems = [...structItems];
                            newItems[idx].amount = Number(e.target.value);
                            setStructItems(newItems);
                          }}
                          placeholder="Amount"
                          className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs text-slate-900 font-mono font-semibold focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <button 
                        type="button" 
                        onClick={() => {
                          const newItems = [...structItems];
                          newItems.splice(idx, 1);
                          setStructItems(newItems);
                        }}
                        className="p-1 text-rose-600 hover:bg-rose-50 rounded-md border border-rose-200 bg-white"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {structItems.length === 0 && <p className="text-xs text-slate-500 italic text-center py-2">Click "Add Item" to add fee heads.</p>}
                  {structItems.length > 0 && (
                    <div className="text-right pt-2 border-t border-slate-100 font-semibold text-xs">
                      <span className="text-slate-500">Total: </span>
                      <span className="text-blue-700 font-mono text-sm font-bold">
                        ₹{structItems.reduce((acc, item) => acc + item.amount, 0).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 mt-4">
                <button type="button" onClick={closeStructureModal} className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-all">Cancel</button>
                <button type="submit" disabled={saveStructureMut.isPending || structItems.length === 0} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-all shadow-sm disabled:opacity-50">
                  {isEditing ? 'Save Changes' : 'Create Structure'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
