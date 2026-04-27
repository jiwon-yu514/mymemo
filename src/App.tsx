/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Tag as TagIcon, 
  Grid, 
  X, 
  Clock,
  MoreVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Note = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
};

const STORAGE_KEY = 'mymemo.notes';

const SEED_DATA: Note[] = [
  {
    id: 1,
    title: "시안 작업 가이드",
    body: "브랜딩 가이드라인에 맞춘 시안 작업 시 폰트와 컬러 팔레트를 엄격히 준수해야 합니다. 로고 비율은 1:1.5로 유지하세요.",
    tags: ["디자인", "가이드"],
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "읽어야 할 책 리스트",
    body: "1. 클린 코드\n2. 리팩터링\n3. 디자인 패턴의 아름다움\n4. 타이포그래피의 원리",
    tags: ["독서", "자기개발"],
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    title: "프로젝트 아이디어",
    body: "로컬 스토리지 기반의 경량화된 메모 앱. 사용자가 태그로 쉽게 분류하고 빠르게 검색할 수 있는 인터페이스 제공.",
    tags: ["업무", "개발"],
    updatedAt: new Date().toISOString(),
  }
];

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  // Modal form states
  const [formTitle, setFormTitle] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formTags, setFormTags] = useState('');

  // Initial load
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setNotes(JSON.parse(stored));
    } else {
      setNotes(SEED_DATA);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
    }
  }, []);

  // Save to localStorage whenever notes change
  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes]);

  // Derived data: Tag list
  const allTags = useMemo(() => {
    const tagMap: Record<string, number> = {};
    notes.forEach(note => {
      note.tags.forEach(tag => {
        tagMap[tag] = (tagMap[tag] || 0) + 1;
      });
    });
    return Object.entries(tagMap).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  // Filtered notes
  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesSearch = 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesTag = selectedTag ? note.tags.includes(selectedTag) : true;
      
      return matchesSearch && matchesTag;
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, searchQuery, selectedTag]);

  const handleOpenModal = (note?: Note) => {
    if (note) {
      setEditingNote(note);
      setFormTitle(note.title);
      setFormBody(note.body);
      setFormTags(note.tags.join(', '));
    } else {
      setEditingNote(null);
      setFormTitle('');
      setFormBody('');
      setFormTags('');
    }
    setIsModalOpen(true);
  };

  const handleSaveNote = () => {
    if (!formTitle.trim()) return;

    const tagsArray = formTags
      .split(',')
      .map(t => t.trim())
      .filter(t => t !== '');

    const newNote: Note = {
      id: editingNote ? editingNote.id : Date.now(),
      title: formTitle,
      body: formBody,
      tags: tagsArray,
      updatedAt: new Date().toISOString(),
    };

    if (editingNote) {
      setNotes(prev => prev.map(n => n.id === editingNote.id ? newNote : n));
    } else {
      setNotes(prev => [newNote, ...prev]);
    }

    setIsModalOpen(false);
  };

  const handleDeleteNote = (id: number) => {
    if (window.confirm('이 메모를 삭제하시겠습니까?')) {
      setNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 md:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Grid className="text-white w-5 h-5" id="app-logo-icon" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800" id="app-title">MyMemo</h1>
        </div>

        <div className="flex flex-1 max-w-2xl w-full gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" id="search-icon" />
            <input 
              type="text" 
              placeholder="제목, 본문, 태그로 검색..."
              className="w-full bg-slate-100 border-none rounded-full py-2 pl-10 pr-4 focus:ring-2 focus:ring-indigo-500 transition-shadow outline-none text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              id="search-input"
            />
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-full flex items-center gap-2 font-medium transition-colors shadow-sm"
            id="new-note-btn"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">새 메모</span>
          </button>
        </div>
      </header>

      <div className="flex bg-slate-50 min-h-[calc(100-73px)]">
        {/* Sidebar */}
        <aside className="hidden md:block w-64 bg-white border-r border-slate-200 p-6 space-y-8 sticky top-[73px] h-[calc(100vh-73px)] overflow-y-auto">
          <div>
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">분류</h2>
            <nav className="space-y-1">
              <button 
                onClick={() => setSelectedTag(null)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${!selectedTag ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`}
                id="filter-all"
              >
                <div className="flex items-center gap-2">
                  <Grid className="w-4 h-4" />
                  전체
                </div>
                <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">{notes.length}</span>
              </button>
            </nav>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">태그 목록</h2>
            <nav className="space-y-1">
              {allTags.map(([tag, count]) => (
                <button 
                  key={tag}
                  onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${selectedTag === tag ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`}
                  id={`filter-tag-${tag}`}
                >
                  <div className="flex items-center gap-2">
                    <TagIcon className="w-4 h-4" />
                    {tag}
                  </div>
                  <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">{count}</span>
                </button>
              ))}
              {allTags.length === 0 && (
                <p className="text-xs text-slate-400 px-3 py-2">등록된 태그가 없습니다.</p>
              )}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800" id="main-list-title">
                {selectedTag ? `${selectedTag} 메모` : '모든 메모'}
                <span className="ml-2 text-sm font-normal text-slate-400">{filteredNotes.length}개</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="notes-grid">
              <AnimatePresence mode="popLayout">
                {filteredNotes.map(note => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    key={note.id}
                    className="group relative bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all h-fit flex flex-col gap-4 overflow-hidden"
                    id={`note-card-${note.id}`}
                  >
                    <div 
                      className="cursor-pointer"
                      onClick={() => handleOpenModal(note)}
                    >
                      <h3 className="font-bold text-lg mb-2 text-slate-800 line-clamp-1">{note.title}</h3>
                      <p className="text-slate-600 text-sm whitespace-pre-wrap line-clamp-4 overflow-hidden mb-4">{note.body}</p>
                    </div>

                    <div className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap gap-1.5">
                      {note.tags.map(tag => (
                        <span 
                          key={tag} 
                          className="bg-indigo-50 text-indigo-600 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wide"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(note.updatedAt).toLocaleDateString()}
                      </div>
                    </div>

                    {/* Delete button (visible on hover) */}
                    <button 
                      onClick={() => handleDeleteNote(note.id)}
                      className="absolute top-4 right-4 p-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all rounded-full hover:bg-rose-50"
                      id={`delete-note-${note.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {filteredNotes.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 text-slate-400">
                <Grid className="w-12 h-12 mb-4 opacity-20" />
                <p>표시할 메모가 없습니다.</p>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              id="modal-overlay"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col"
              id="modal-content"
            >
              <div className="px-6 py-4 flex items-center justify-between border-b border-slate-100">
                <h3 className="text-xl font-bold text-slate-800">{editingNote ? '메모 수정' : '새로운 메모'}</h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
                  id="modal-close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-500 ml-1">제목</label>
                  <input 
                    autoFocus
                    type="text" 
                    placeholder="제목을 입력하세요"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    id="input-title"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-500 ml-1">본문</label>
                  <textarea 
                    placeholder="내용을 입력하세요..."
                    rows={6}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow resize-none"
                    value={formBody}
                    onChange={(e) => setFormBody(e.target.value)}
                    id="input-body"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-500 ml-1">태그 (쉼표로 구분)</label>
                  <div className="relative">
                    <TagIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="예: 디자인, 업무, 가이드"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-11 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                      value={formTags}
                      onChange={(e) => setFormTags(e.target.value)}
                      id="input-tags"
                    />
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 flex items-center justify-end gap-3 mt-4">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2.5 rounded-xl font-semibold text-slate-500 hover:bg-slate-200 transition-colors"
                  id="cancel-save"
                >
                  취소
                </button>
                <button 
                  onClick={handleSaveNote}
                  disabled={!formTitle.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-2.5 rounded-xl font-semibold transition-colors shadow-lg shadow-indigo-200"
                  id="confirm-save"
                >
                  {editingNote ? '수정 완료' : '메모 저장'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

