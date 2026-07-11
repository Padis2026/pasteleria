// ====================================
// REGIONES Y COMUNAS DE CHILE
// Arreglo complementario para los selects en cascada
// del formulario de Usuario / Checkout.
// ====================================

export const regiones = [
  { id: 'arica-parinacota', nombre: 'Arica y Parinacota', comunas: ['Arica', 'Camarones', 'Putre', 'General Lagos'] },
  { id: 'tarapaca', nombre: 'Tarapacá', comunas: ['Iquique', 'Alto Hospicio', 'Pozo Almonte', 'Camiña', 'Colchane', 'Huara', 'Pica'] },
  { id: 'antofagasta', nombre: 'Antofagasta', comunas: ['Antofagasta', 'Mejillones', 'Sierra Gorda', 'Taltal', 'Calama', 'Ollagüe', 'San Pedro de Atacama', 'Tocopilla', 'María Elena'] },
  { id: 'atacama', nombre: 'Atacama', comunas: ['Copiapó', 'Caldera', 'Tierra Amarilla', 'Chañaral', 'Diego de Almagro', 'Vallenar', 'Alto del Carmen', 'Freirina', 'Huasco'] },
  { id: 'coquimbo', nombre: 'Coquimbo', comunas: ['La Serena', 'Coquimbo', 'Andacollo', 'La Higuera', 'Paihuano', 'Vicuña', 'Illapel', 'Canela', 'Los Vilos', 'Salamanca', 'Ovalle', 'Combarbalá', 'Monte Patria', 'Punitaqui', 'Río Hurtado'] },
  { id: 'valparaiso', nombre: 'Valparaíso', comunas: ['Valparaíso', 'Viña del Mar', 'Concón', 'Quilpué', 'Villa Alemana', 'Quintero', 'Puchuncaví', 'Casablanca', 'Juan Fernández', 'San Antonio', 'Cartagena', 'El Quisco', 'El Tabo', 'Algarrobo', 'Los Andes', 'San Felipe', 'Quillota', 'La Ligua', 'Petorca', 'Isla de Pascua'] },
  { id: 'metropolitana', nombre: 'Metropolitana de Santiago', comunas: ['Santiago', 'Providencia', 'Las Condes', 'Vitacura', 'Ñuñoa', 'La Reina', 'Macul', 'Peñalolén', 'La Florida', 'Puente Alto', 'San Bernardo', 'Maipú', 'Pudahuel', 'Quilicura', 'Huechuraba', 'Recoleta', 'Independencia', 'Estación Central', 'Cerrillos', 'La Cisterna', 'San Miguel', 'Colina', 'Melipilla', 'Talagante'] },
  { id: 'ohiggins', nombre: "Libertador Gral. Bernardo O'Higgins", comunas: ['Rancagua', 'Machalí', 'Graneros', 'Rengo', 'San Fernando', 'Santa Cruz', 'Pichilemu', 'San Vicente', 'Coltauco', 'Doñihue'] },
  { id: 'maule', nombre: 'Maule', comunas: ['Talca', 'Curicó', 'Linares', 'Constitución', 'Cauquenes', 'Molina', 'San Clemente', 'Parral', 'San Javier', 'Pelluhue'] },
  { id: 'nuble', nombre: 'Ñuble', comunas: ['Chillán', 'Chillán Viejo', 'San Carlos', 'Bulnes', 'Quirihue', 'Coihueco', 'San Nicolás', 'Yungay'] },
  { id: 'biobio', nombre: 'Biobío', comunas: ['Concepción', 'Talcahuano', 'San Pedro de la Paz', 'Chiguayante', 'Hualpén', 'Coronel', 'Lota', 'Los Ángeles', 'Tomé', 'Penco'] },
  { id: 'araucania', nombre: 'La Araucanía', comunas: ['Temuco', 'Padre Las Casas', 'Villarrica', 'Pucón', 'Angol', 'Victoria', 'Lautaro', 'Nueva Imperial', 'Carahue'] },
  { id: 'los-rios', nombre: 'Los Ríos', comunas: ['Valdivia', 'La Unión', 'Río Bueno', 'Panguipulli', 'Los Lagos', 'Paillaco', 'Futrono', 'Lanco'] },
  { id: 'los-lagos', nombre: 'Los Lagos', comunas: ['Puerto Montt', 'Puerto Varas', 'Osorno', 'Castro', 'Ancud', 'Frutillar', 'Llanquihue', 'Quellón', 'Calbuco'] },
  { id: 'aysen', nombre: 'Aysén del Gral. Carlos Ibáñez del Campo', comunas: ['Coyhaique', 'Aysén', 'Chile Chico', 'Cochrane', 'Cisnes'] },
  { id: 'magallanes', nombre: 'Magallanes y de la Antártica Chilena', comunas: ['Punta Arenas', 'Puerto Natales', 'Porvenir', 'Cabo de Hornos', 'Laguna Blanca', 'Río Verde'] },
];

export function getComunas(regionId) {
  const region = regiones.find((r) => r.id === regionId);
  return region ? region.comunas : [];
}
