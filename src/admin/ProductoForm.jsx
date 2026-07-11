import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getProductById, createProduct, updateProduct, getCategories } from '../data/products';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const emptyForm = { id: '', name: '', desc: '', price: '', stock: '', stockCritico: '', category: '', image: '', customizable: false, onSale: false, salePrice: '' };

export default function ProductoForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const readOnlyParam = searchParams.get('ro') === '1';
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const isEditing = !!id;
  const readOnly = readOnlyParam || !isAdmin;
  const cats = useMemo(() => getCategories(), []);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (id) {
      const p = getProductById(id);
      if (p) {
        setForm({
          id: p.id, name: p.name, desc: p.desc || '', price: p.price, stock: p.stock ?? 0,
          stockCritico: p.stockCritico ?? '', category: p.category, image: p.image || '',
          customizable: !!p.customizable, onSale: !!p.onSale, salePrice: p.salePrice ?? '',
        });
      }
    } else if (!isAdmin) {
      navigate('/admin/productos');
    }
  }, [id, isAdmin, navigate]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const e = {};
    if (!form.id || form.id.length < 3) e.id = 'El código es obligatorio (mínimo 3 caracteres)';
    if (!form.name || form.name.length > 100) e.name = 'El nombre es obligatorio (máx. 100 caracteres)';
    const price = parseFloat(form.price);
    if (isNaN(price) || price < 0) e.price = 'El precio es obligatorio y no puede ser negativo';
    const stock = parseInt(form.stock);
    if (isNaN(stock) || stock < 0 || !Number.isInteger(stock)) e.stock = 'El stock es obligatorio (entero, mínimo 0)';
    if (!form.category) e.category = 'Selecciona una categoría';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    setFormError('');
    if (!validate()) return;

    const data = {
      id: form.id.trim(), name: form.name.trim(), desc: form.desc.trim(),
      price: parseFloat(form.price), stock: parseInt(form.stock),
      stockCritico: form.stockCritico === '' ? null : parseInt(form.stockCritico),
      category: form.category, image: form.image.trim() || '/assets/torta-cuadrada-chocolate.jpg',
      customizable: form.customizable, emoji: '🎂',
      onSale: form.onSale, salePrice: form.onSale && form.salePrice !== '' ? parseFloat(form.salePrice) : null,
    };

    try {
      if (isEditing) {
        updateProduct(form.id, data);
        showToast('✅ Producto actualizado correctamente.');
      } else {
        createProduct(data);
        showToast('✅ Producto creado correctamente.');
      }
      navigate('/admin/productos');
    } catch (err) {
      setFormError(err.message);
    }
  }

  return (
    <div>
      <h1 className="font-brand text-chocolate mb-4">{readOnly ? 'Ver Producto' : isEditing ? 'Editar Producto' : 'Nuevo Producto'}</h1>

      <div className="card border-0 shadow-sm p-4" style={{ maxWidth: 700 }}>
        {formError && <div className="alert alert-danger small">{formError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <fieldset disabled={readOnly}>
            <div className="mb-3">
              <label className="form-label" htmlFor="pfId">Código producto*</label>
              <input id="pfId" className={`form-control ${errors.id ? 'is-invalid' : ''}`} value={form.id} disabled={isEditing} onChange={(e) => update('id', e.target.value)} />
              <div className="form-text">Mínimo 3 caracteres, sin límite máximo</div>
              {errors.id && <div className="invalid-feedback d-block">{errors.id}</div>}
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="pfName">Nombre*</label>
              <input id="pfName" maxLength={100} className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={form.name} onChange={(e) => update('name', e.target.value)} />
              {errors.name && <div className="invalid-feedback">{errors.name}</div>}
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="pfDesc">Descripción (opcional)</label>
              <textarea id="pfDesc" rows={3} maxLength={500} className="form-control" value={form.desc} onChange={(e) => update('desc', e.target.value)} />
              <div className="form-text">{form.desc.length}/500 caracteres</div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <label className="form-label" htmlFor="pfPrice">Precio (CLP)*</label>
                <input id="pfPrice" type="number" min="0" step="0.01" className={`form-control ${errors.price ? 'is-invalid' : ''}`} value={form.price} onChange={(e) => update('price', e.target.value)} />
                {errors.price && <div className="invalid-feedback">{errors.price}</div>}
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="pfStock">Stock*</label>
                <input id="pfStock" type="number" min="0" step="1" className={`form-control ${errors.stock ? 'is-invalid' : ''}`} value={form.stock} onChange={(e) => update('stock', e.target.value)} />
                {errors.stock && <div className="invalid-feedback">{errors.stock}</div>}
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="pfStockCritico">Stock crítico</label>
                <input id="pfStockCritico" type="number" min="0" step="1" className="form-control" value={form.stockCritico} onChange={(e) => update('stockCritico', e.target.value)} />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="pfCategory">Categoría*</label>
              <select id="pfCategory" className={`form-select ${errors.category ? 'is-invalid' : ''}`} value={form.category} onChange={(e) => update('category', e.target.value)}>
                <option value="">-- Selecciona --</option>
                {cats.filter((c) => c.id !== 'all').map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
              {errors.category && <div className="invalid-feedback d-block">{errors.category}</div>}
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="pfImage">Imagen (ruta, opcional)</label>
              <input id="pfImage" className="form-control" placeholder="/assets/mi-producto.jpg" value={form.image} onChange={(e) => update('image', e.target.value)} />
            </div>

            <div className="form-check mb-3">
              <input type="checkbox" className="form-check-input" id="customizable" checked={form.customizable} onChange={(e) => update('customizable', e.target.checked)} />
              <label className="form-check-label" htmlFor="customizable">Permite mensaje personalizado</label>
            </div>

            <div className="form-check mb-2">
              <input type="checkbox" className="form-check-input" id="onSale" checked={form.onSale} onChange={(e) => update('onSale', e.target.checked)} />
              <label className="form-check-label" htmlFor="onSale">Producto en oferta</label>
            </div>
            {form.onSale && (
              <div className="mb-3" style={{ maxWidth: 220 }}>
                <label className="form-label" htmlFor="pfSalePrice">Precio de oferta (CLP)</label>
                <input id="pfSalePrice" type="number" min="0" className="form-control" value={form.salePrice} onChange={(e) => update('salePrice', e.target.value)} />
              </div>
            )}
          </fieldset>

          {!readOnly && (
            <div className="d-flex gap-2 mt-3">
              <button type="submit" className="btn btn-chocolate">💾 Guardar producto</button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/admin/productos')}>Cancelar</button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
