import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useProducts } from '../context/ProductsContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function CategoriaForm() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const isEditing = !!id;
  const { categories, addCategory, editCategory } = useProducts();

  const [form, setForm] = useState({ id: '', label: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/categorias');
      return;
    }
    if (id) {
      const cat = categories.find((c) => c.id === id);
      if (cat) setForm({ id: cat.id, label: cat.label });
    }
  }, [id, isAdmin, navigate, categories]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const e = {};
    if (!form.id.trim() || form.id.length < 3) e.id = 'El identificador es obligatorio (mínimo 3 caracteres)';
    if (!/^[a-z0-9-]+$/.test(form.id.trim())) e.id = 'Usa solo minúsculas, números y guiones (ej: tortas-especiales)';
    if (!form.label.trim() || form.label.length > 100) e.label = 'El nombre es obligatorio (máx. 100 caracteres)';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    setFormError('');
    if (!validate()) return;

    try {
      if (isEditing) {
        editCategory(id, { label: form.label.trim() });
        showToast('✅ Categoría actualizada correctamente.');
      } else {
        addCategory({ id: form.id.trim(), label: form.label.trim() });
        showToast('✅ Categoría creada correctamente.');
      }
      navigate('/admin/categorias');
    } catch (err) {
      setFormError(err.message);
    }
  }

  return (
    <div>
      <h1 className="font-brand text-chocolate mb-4">{isEditing ? 'Editar Categoría' : 'Nueva Categoría'}</h1>

      <div className="card border-0 shadow-sm p-4" style={{ maxWidth: 500 }}>
        {formError && <div className="alert alert-danger small">{formError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label" htmlFor="catId">Identificador*</label>
            <input id="catId" className={`form-control ${errors.id ? 'is-invalid' : ''}`} value={form.id} disabled={isEditing} onChange={(e) => update('id', e.target.value)} />
            <div className="form-text">Solo minúsculas, números y guiones. Ej: tortas-especiales</div>
            {errors.id && <div className="invalid-feedback d-block">{errors.id}</div>}
          </div>

          <div className="mb-4">
            <label className="form-label" htmlFor="catLabel">Nombre*</label>
            <input id="catLabel" maxLength={100} className={`form-control ${errors.label ? 'is-invalid' : ''}`} value={form.label} onChange={(e) => update('label', e.target.value)} />
            {errors.label && <div className="invalid-feedback">{errors.label}</div>}
          </div>

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-chocolate">💾 Guardar categoría</button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/admin/categorias')}>Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  );
}
