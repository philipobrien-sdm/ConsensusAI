import React, { useState, useRef } from 'react';
import { X, Users, Plus, Trash2, Edit2, Save, Download, Upload, Check } from 'lucide-react';
import { StakeholderProfile } from '../types';

interface StakeholderModalProps {
  isOpen: boolean;
  onClose: () => void;
  stakeholders: StakeholderProfile[];
  onUpdate: (stakeholders: StakeholderProfile[]) => void;
}

export const StakeholderModal: React.FC<StakeholderModalProps> = ({ isOpen, onClose, stakeholders, onUpdate }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempProfile, setTempProfile] = useState<StakeholderProfile | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleEdit = (profile: StakeholderProfile) => {
    setEditingId(profile.id);
    setTempProfile({ ...profile });
  };

  const handleSave = () => {
    if (tempProfile && editingId) {
      onUpdate(stakeholders.map(s => s.id === editingId ? tempProfile : s));
      setEditingId(null);
      setTempProfile(null);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this stakeholder?")) {
      onUpdate(stakeholders.filter(s => s.id !== id));
    }
  };

  const handleAdd = () => {
    const newProfile: StakeholderProfile = {
      id: Date.now().toString(),
      name: "New Stakeholder",
      role: "Role",
      priorities: ["Priority 1"],
      concerns: ["Concern 1"]
    };
    onUpdate([...stakeholders, newProfile]);
    setEditingId(newProfile.id);
    setTempProfile(newProfile);
  };

  const handleExport = () => {
    const data = JSON.stringify(stakeholders, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `stakeholder-profiles-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        const importedData = JSON.parse(json);
        if (Array.isArray(importedData)) {
          if (stakeholders.length > 0) {
             if (!window.confirm("This will overwrite your existing stakeholder data. Continue?")) {
                 return;
             }
          }
          onUpdate(importedData);
        } else {
          alert("Invalid stakeholder file format");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to load stakeholder file");
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const updateTempField = (field: keyof StakeholderProfile, value: string) => {
      if (tempProfile) {
          setTempProfile({ ...tempProfile, [field]: value });
      }
  };

  const updateTempArray = (field: 'priorities' | 'concerns', index: number, value: string) => {
      if (tempProfile) {
          const newArray = [...tempProfile[field]];
          newArray[index] = value;
          setTempProfile({ ...tempProfile, [field]: newArray });
      }
  };

  const addArrayItem = (field: 'priorities' | 'concerns') => {
      if (tempProfile) {
          setTempProfile({ ...tempProfile, [field]: [...tempProfile[field], "New Item"] });
      }
  };
  
  const removeArrayItem = (field: 'priorities' | 'concerns', index: number) => {
      if (tempProfile) {
          const newArray = tempProfile[field].filter((_, i) => i !== index);
          setTempProfile({ ...tempProfile, [field]: newArray });
      }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-5xl h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
                <h2 className="text-lg font-bold text-slate-800">Stakeholder Understanding</h2>
                <p className="text-xs text-slate-500">Manage key stakeholders, their goals, and potential friction points.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleExport} className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-500 hover:text-blue-600 border border-transparent hover:border-slate-200 transition-all" title="Export JSON">
                <Download className="w-5 h-5" />
            </button>
            <button onClick={() => importInputRef.current?.click()} className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-500 hover:text-blue-600 border border-transparent hover:border-slate-200 transition-all" title="Import JSON">
                <Upload className="w-5 h-5" />
                <input ref={importInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
            </button>
            <div className="h-6 w-px bg-slate-300 mx-2"></div>
            <button onClick={onClose} className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors">
                <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
           {stakeholders.length === 0 && (
               <div className="flex flex-col items-center justify-center h-64 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-white">
                   <Users className="w-12 h-12 mb-4 opacity-50" />
                   <p className="font-medium">No stakeholders defined yet</p>
                   <p className="text-sm mt-1">Upload a Priorities document to auto-generate, or add manually.</p>
                   <button onClick={handleAdd} className="mt-4 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors">
                       Add Manually
                   </button>
               </div>
           )}

           <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
               {stakeholders.map((profile) => (
                   <div key={profile.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden group hover:border-blue-300 transition-all">
                       {editingId === profile.id && tempProfile ? (
                           <div className="p-4 space-y-3 bg-blue-50/30">
                               <div className="flex gap-2">
                                   <input 
                                     value={tempProfile.name} 
                                     onChange={(e) => updateTempField('name', e.target.value)}
                                     className="flex-1 p-2 border border-slate-300 rounded text-sm font-bold"
                                     placeholder="Stakeholder Name"
                                   />
                                   <input 
                                     value={tempProfile.role} 
                                     onChange={(e) => updateTempField('role', e.target.value)}
                                     className="flex-1 p-2 border border-slate-300 rounded text-sm text-slate-600"
                                     placeholder="Role / Department"
                                   />
                               </div>
                               
                               <div className="space-y-2">
                                   <label className="text-xs font-bold text-slate-500 uppercase">Priorities</label>
                                   {tempProfile.priorities.map((p, idx) => (
                                       <div key={idx} className="flex gap-2">
                                            <input 
                                                value={p}
                                                onChange={(e) => updateTempArray('priorities', idx, e.target.value)}
                                                className="flex-1 p-1.5 border border-slate-300 rounded text-xs"
                                            />
                                            <button onClick={() => removeArrayItem('priorities', idx)} className="text-red-400 hover:text-red-600">
                                                <X className="w-4 h-4" />
                                            </button>
                                       </div>
                                   ))}
                                   <button onClick={() => addArrayItem('priorities')} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                                       <Plus className="w-3 h-3" /> Add Priority
                                   </button>
                               </div>

                               <div className="space-y-2">
                                   <label className="text-xs font-bold text-slate-500 uppercase">Concerns</label>
                                   {tempProfile.concerns.map((c, idx) => (
                                       <div key={idx} className="flex gap-2">
                                            <input 
                                                value={c}
                                                onChange={(e) => updateTempArray('concerns', idx, e.target.value)}
                                                className="flex-1 p-1.5 border border-slate-300 rounded text-xs"
                                            />
                                            <button onClick={() => removeArrayItem('concerns', idx)} className="text-red-400 hover:text-red-600">
                                                <X className="w-4 h-4" />
                                            </button>
                                       </div>
                                   ))}
                                   <button onClick={() => addArrayItem('concerns')} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                                       <Plus className="w-3 h-3" /> Add Concern
                                   </button>
                               </div>

                               <div className="flex justify-end gap-2 mt-4 pt-2 border-t border-blue-100">
                                   <button onClick={() => setEditingId(null)} className="px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 rounded">Cancel</button>
                                   <button onClick={handleSave} className="px-3 py-1.5 text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 rounded flex items-center gap-1">
                                       <Check className="w-3 h-3" /> Save
                                   </button>
                               </div>
                           </div>
                       ) : (
                           <div className="p-4">
                               <div className="flex justify-between items-start mb-3">
                                   <div>
                                       <h3 className="font-bold text-slate-800 text-lg">{profile.name}</h3>
                                       <p className="text-sm text-slate-500">{profile.role}</p>
                                   </div>
                                   <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                       <button onClick={() => handleEdit(profile)} className="p-1.5 hover:bg-slate-100 rounded text-slate-400 hover:text-blue-500"><Edit2 className="w-4 h-4" /></button>
                                       <button onClick={() => handleDelete(profile.id)} className="p-1.5 hover:bg-slate-100 rounded text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                                   </div>
                               </div>

                               <div className="grid grid-cols-2 gap-4">
                                   <div>
                                       <h4 className="text-[10px] font-bold text-green-600 uppercase mb-1 flex items-center gap-1">
                                           Key Priorities
                                       </h4>
                                       <ul className="list-disc list-inside space-y-1">
                                           {profile.priorities.map((p, i) => (
                                               <li key={i} className="text-xs text-slate-600 leading-snug">{p}</li>
                                           ))}
                                       </ul>
                                   </div>
                                   <div>
                                       <h4 className="text-[10px] font-bold text-orange-600 uppercase mb-1 flex items-center gap-1">
                                           Potential Friction
                                       </h4>
                                        <ul className="list-disc list-inside space-y-1">
                                           {profile.concerns.map((c, i) => (
                                               <li key={i} className="text-xs text-slate-600 leading-snug">{c}</li>
                                           ))}
                                       </ul>
                                   </div>
                               </div>
                           </div>
                       )}
                   </div>
               ))}
           </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex justify-end">
            <button onClick={handleAdd} className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors shadow-sm text-sm font-medium">
                <Plus className="w-4 h-4" /> Add Stakeholder
            </button>
        </div>
      </div>
    </div>
  );
};
