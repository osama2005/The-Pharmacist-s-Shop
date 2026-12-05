/* Category helpers */
(function (global) {
  function getMainCategories(cats) {
    return cats.filter(c => !c.parent).sort((a,b)=> (a.order||0)-(b.order||0));
  }
  function getSubCategories(cats, parentId) {
    return cats.filter(c => c.parent === parentId).sort((a,b)=> (a.order||0)-(b.order||0));
  }
  function getCategoryById(cats, id) {
    return cats.find(c => c.id === id);
  }
  function getCategoryPath(cats, id) {
    const c = getCategoryById(cats, id);
    if (!c) return '';
    if (c.parent) {
      const p = getCategoryById(cats, c.parent);
      return (p ? p.name + ' / ' : '') + c.name;
    }
    return c.name;
  }
  global.Cats = { getMainCategories, getSubCategories, getCategoryById, getCategoryPath };
})(window);
