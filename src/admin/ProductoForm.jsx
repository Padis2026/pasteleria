import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useProducts } from '../context/ProductsContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { calcularPrecioOferta, getOfferStatus, OFFER_STATUS_LABELS } from '../data/offers';
import { formatPrice, getProductById as fetchProductById } from '../data/products';

const emptyForm = {
  id: '', name: '', desc: '', price: '', stock: '', stockCritico: '', category: '', image: '', customizable: false,
  onSale: false, discountType: 'percentage', discountValue: '', salePrice: '', saleStart: '', saleEnd: '', offerLabel: '',
};

export default function ProductoForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const readOnlyParam = searchParams.get('ro') === '1';
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const isEditing = !!id;
  const readOnly = readOnlyParam || !isAdmin;
  const { categories: cats, addProduct, editProduct } = useProducts();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (id) {
      const p = fetchProductById(id);
      if (p) {
        setForm({
          id: p.id, name: p.name, desc: p.desc || '', price: p.price, stock: p.stock ?? 0,
          stockCritico: p.stockCritico ?? '', category: p.category, image: p.image || '',
          customizable: !!p.customizable, onSale: !!p.onSale,
          discountType: p.discountType || 'percentage',
          discountValue: p.discountValue ?? '',
          salePrice: p.salePrice ?? '',
          saleStart: p.saleStart || '', saleEnd: p.saleEnd || '', offerLabel: p.offerLabel || '',
        });
      }
    } else if (!isAdmin) {
      navigate('/admin/productos');
    }
  }, [id, isAdmin, navigate]);

  function update(field, value) {
    setForm((f) => {
      const next = { ...f, [field]: value };
      // Recalcular el precio de oferta en vivo mientras se edita porcentaje/precio fijo
      if (field === 'discountValue' || field === 'discountType' || field === 'price') {
        const price = parseFloat(field === 'price' ? value : f.price) || 0;
        const discountValue = parseFloat(field === 'discountValue' ? value : f.discountValue);
        if (!isNaN(discountValue)) {
          next.salePrice = calcularPrecioOferta({ price, discountType: next.discountType, discountValue });
        }
      }
      return next;
    });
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

    if (form.onSale) {
      const discountValue = parseFloat(form.discountValue);
      if (isNaN(discountValue)) {
        e.discountValue = 'Ingresa el valor del descuento';
      } else if (form.discountType === 'percentage' && (discountValue < 1 || discountValue > 99)) {
        e.discountValue = 'El porcentaje debe estar entre 1 y 99';
      }

      const salePrice = parseFloat(form.salePrice);
      if (isNaN(salePrice) || salePrice <= 0) {
        e.salePrice = 'El precio de oferta es obligatorio';
      } else if (!isNaN(price) && salePrice >= price) {
        e.salePrice = 'El precio de oferta debe ser menor que el precio normal';
      }

      if (form.saleStart && form.saleEnd && form.saleEnd < form.saleStart) {
        e.saleEnd = 'La fecha de término debe ser posterior a la fecha de inicio';
      }
    }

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
      onSale: form.onSale,
      discountType: form.onSale ? form.discountType : null,
      discountValue: form.onSale && form.discountValue !== '' ? parseFloat(form.discountValue) : null,
      salePrice: form.onSale && form.salePrice !== '' ? parseFloat(form.salePrice) : null,
      saleStart: form.onSale ? form.saleStart : '',
      saleEnd: form.onSale ? form.saleEnd : '',
      offerLabel: form.onSale ? form.offerLabel.trim() : '',
    };

    try {
      if (isEditing) {
        editProduct(form.id, data);
        showToast('✅ Producto actualizado correctamente.');
      } else {
        addProduct(data);
        showToast('✅ Producto creado correctamente.');
      }
      navigate('/admin/productos');
    } catch (err) {
      setFormError(err.message);
    }
  }

  const previewStatus = form.onSale ? getOfferStatus({ onSale: true, saleStart: form.saleStart, saleEnd: form.saleEnd }) : null;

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

            <hr />

            <div className="form-check mb-3">
              <input type="checkbox" className="form-check-input" id="onSale" checked={form.onSale} onChange={(e) => update('onSale', e.target.checked)} />
              <label className="form-check-label fw-bold" htmlFor="onSale">🏷️ Producto en oferta</label>
            </div>

            {form.onSale && (
              <div className="bg-crema rounded p-3 mb-3">
                {previewStatus && (
                  <span className={`badge mb-2 ${previewStatus === 'activa' ? 'bg-success' : previewStatus === 'programada' ? 'bg-info text-dark' : 'bg-danger'}`}>
                    {OFFER_STATUS_LABELS[previewStatus]}
                  </span>
                )}

                <div className="mb-3">
                  <label className="form-label d-block">Tipo de descuento</label>
                  <div className="form-check form-check-inline">
                    <input className="form-check-input" type="radio" name="discountType" id="dtPercentage" value="percentage" checked={form.discountType === 'percentage'} onChange={() => update('discountType', 'percentage')} />
                    <label className="form-check-label" htmlFor="dtPercentage">Porcentaje</label>
                  </div>
                  <div className="form-check form-check-inline">
                    <input className="form-check-input" type="radio" name="discountType" id="dtFixed" value="fixed" checked={form.discountType === 'fixed'} onChange={() => update('discountType', 'fixed')} />
                    <label className="form-check-label" htmlFor="dtFixed">Precio fijo</label>
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="pfDiscountValue">
                      {form.discountType === 'percentage' ? 'Porcentaje de descuento (1-99)*' : 'Precio de oferta (CLP)*'}
                    </label>
                    <input
                      id="pfDiscountValue" type="number" min={form.discountType === 'percentage' ? 1 : 0} max={form.discountType === 'percentage' ? 99 : undefined}
                      className={`form-control ${errors.discountValue ? 'is-invalid' : ''}`}
                      value={form.discountType === 'fixed' ? form.salePrice : form.discountValue}
                      onChange={(e) => {
                        if (form.discountType === 'fixed') {
                          update('discountValue', e.target.value);
                          update('salePrice', e.target.value);
                        } else {
                          update('discountValue', e.target.value);
                        }
                      }}
                    />
                    {errors.discountValue && <div className="invalid-feedback">{errors.discountValue}</div>}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="pfSalePrice">Precio final de oferta (CLP)</label>
                    <input
                      id="pfSalePrice" type="number" min="0"
                      className={`form-control ${errors.salePrice ? 'is-invalid' : ''}`}
                      value={form.salePrice}
                      disabled={form.discountType === 'percentage'}
                      onChange={(e) => update('salePrice', e.target.value)}
                    />
                    <div className="form-text">
                      {form.discountType === 'percentage' ? 'Calculado automáticamente según el porcentaje' : 'Editable directamente'}
                      {form.price && form.salePrice && ` · Precio normal: ${formatPrice(form.price)}`}
                    </div>
                    {errors.salePrice && <div className="invalid-feedback">{errors.salePrice}</div>}
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="pfSaleStart">Fecha inicio (opcional)</label>
                    <input id="pfSaleStart" type="date" className="form-control" value={form.saleStart} onChange={(e) => update('saleStart', e.target.value)} />
                    <div className="form-text">Vacío = activa desde ahora</div>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="pfSaleEnd">Fecha término (opcional)</label>
                    <input id="pfSaleEnd" type="date" className={`form-control ${errors.saleEnd ? 'is-invalid' : ''}`} value={form.saleEnd} onChange={(e) => update('saleEnd', e.target.value)} />
                    <div className="form-text">Vacío = sin fecha límite</div>
                    {errors.saleEnd && <div className="invalid-feedback d-block">{errors.saleEnd}</div>}
                  </div>
                </div>

                <div className="mb-1">
                  <label className="form-label" htmlFor="pfOfferLabel">Texto promocional (opcional)</label>
                  <input id="pfOfferLabel" maxLength={80} className="form-control" placeholder="Ej: Oferta aniversario" value={form.offerLabel} onChange={(e) => update('offerLabel', e.target.value)} />
                </div>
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
