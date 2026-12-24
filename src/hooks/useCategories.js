import { useState, useEffect, useCallback } from 'react';
import { storage } from '../services/storage';
import { DEFAULT_CATEGORIES } from '../data/categories';

export function useCategories() {
  const [categories, setCategories] = useState(() => storage.getCategories());

  useEffect(() => {
    storage.saveCategories(categories);
  }, [categories]);

  const addCategory = useCallback((name, description = '', color = '#6366f1') => {
    const id = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') + '-' + Date.now().toString(36).slice(-4);
    setCategories((prev) => [
      ...prev,
      {
        id,
        name: name.trim(),
        description: description.trim(),
        color,
        isAcademic: false,
        visible: true,
        subcategories: [],
      },
    ]);
  }, []);

  const renameCategory = useCallback((id, newName) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, name: newName.trim() } : c))
    );
  }, []);

  const toggleCategoryVisibility = useCallback((id) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, visible: c.visible === false } : c))
    );
  }, []);

  const removeCategory = useCallback((id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const addSubcategory = useCallback((categoryId, subName) => {
    const trimmed = subName.trim();
    if (!trimmed) return;
    setCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId && !c.subcategories.includes(trimmed)
          ? { ...c, subcategories: [...c.subcategories, trimmed] }
          : c
      )
    );
  }, []);

  const removeSubcategory = useCallback((categoryId, subName) => {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId
          ? { ...c, subcategories: c.subcategories.filter((s) => s !== subName) }
          : c
      )
    );
  }, []);

  const resetCategories = useCallback(() => {
    setCategories(DEFAULT_CATEGORIES);
  }, []);

  return {
    categories,
    setCategories,
    addCategory,
    renameCategory,
    toggleCategoryVisibility,
    removeCategory,
    addSubcategory,
    removeSubcategory,
    resetCategories,
  };
}
