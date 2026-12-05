// ============================================================================
// TALLER PRÁCTICO DE BASES DE DATOS NoSQL (MongoDB Atlas)
// Especialización en Ciencia de Datos
// ============================================================================
// Base de datos: ecommerce_taller
// Colecciones:
//   1. clientes:  _id, nombre, email, ciudad, segmento, fecha_registro, direccion {pais, depto}
//   2. ordenes:   _id, id_cliente, fecha_orden, canal_venta, metodo_pago, estado,
//                 tiempo_entrega_dias, items [{id_producto, cantidad, precio_unit}], total_orden, resena
//   3. productos: _id, sku, nombre, categoria, marca, precio_base ("$47.38"), stock,
//                 atributos {color, talla, peso_kg}
//
// URI de conexión (configurar en MongoDB for VS Code):
// mongodb+srv://estudiante_taller:claseIA@cluster0.wrt7oj0.mongodb.net/
// ============================================================================

use('ecommerce_taller');


// ============================================================================
// NIVEL 1: BAJO (Consultas Básicas, Filtros Simples y Proyecciones)
// ============================================================================

// Consulta 1: Inspección inicial de documentos
// Recupera un único documento de cada colección (clientes, ordenes y productos)
// para verificar la estructura real de sus campos y tipos de datos.
print("=== Consulta 1: Inspección inicial ===");
printjson({
  cliente: db.clientes.findOne(),
  orden: db.ordenes.findOne(),
  producto: db.productos.findOne()
});


// Consulta 2: Filtrado exacto por categoría
// Lista el sku, nombre, marca y stock (excluyendo el _id) de todos los productos
// que pertenecen a la categoría 'Hogar'.
print("=== Consulta 2: Productos categoría Hogar ===");
printjson(
  db.productos.find(
    { categoria: 'Hogar' },
    { _id: 0, sku: 1, nombre: 1, marca: 1, stock: 1 }
  ).limit(10).toArray()
);


// Consulta 3: Operadores relacionales en inventario
// Encuentra todos los productos cuyo stock sea menor o igual a 15 unidades,
// ordenados de menor a mayor stock.
print("=== Consulta 3: Productos con stock <= 15 ===");
printjson(
  db.productos.find({ stock: { $lte: 15 } }).sort({ stock: 1 }).limit(10).toArray()
);


// Consulta 4: Filtro múltiple con $in
// Obtén todas las órdenes cuyo estado sea 'Cancelada' o 'Devuelta',
// mostrando únicamente _id, id_cliente, estado y total_orden.
print("=== Consulta 4: Órdenes Canceladas o Devueltas ===");
printjson(
  db.ordenes.find(
    { estado: { $in: ['Cancelada', 'Devuelta'] } },
    { _id: 1, id_cliente: 1, estado: 1, total_orden: 1 }
  ).limit(10).toArray()
);


// Consulta 5: Detección de valores nulos
// Cuenta cuántos clientes tienen el campo ciudad igual a null o inexistente,
// y muestra los primeros 5 registros encontrados.
print("=== Consulta 5: Clientes con ciudad null o inexistente ===");
printjson({
  total_sin_ciudad: db.clientes.countDocuments({ ciudad: null }),
  muestra: db.clientes.find({ ciudad: null }).limit(5).toArray()
});


// Consulta 6: Consultas sobre documentos embebidos (Dot Notation)
// Lista el nombre, email y segmento de todos los clientes cuya dirección
// (direccion.pais) corresponda a 'Colombia' o 'Cuba'.
print("=== Consulta 6: Clientes de Colombia o Cuba ===");
printjson(
  db.clientes.find(
    { 'direccion.pais': { $in: ['Colombia', 'Cuba'] } },
    { _id: 0, nombre: 1, email: 1, segmento: 1, 'direccion.pais': 1 }
  ).limit(10).toArray()
);


// Consulta 7: Búsqueda por atributos anidados
// Encuentra todos los productos de color 'Negro' (atributos.color) y talla 'XL'
// (atributos.talla), ordenados descendentemente por atributos.peso_kg.
print("=== Consulta 7: Productos Negro talla XL ===");
printjson(
  db.productos.find({
    'atributos.color': 'Negro',
    'atributos.talla': 'XL'
  }).sort({ 'atributos.peso_kg': -1 }).limit(10).toArray()
);


// Consulta 8: Rangos numéricos y canal de venta
// Recupera las órdenes realizadas por el canal_venta 'Web' cuyo total_orden
// esté estrictamente entre 500 y 1500 dólares.
print("=== Consulta 8: Órdenes Web entre 500 y 1500 ===");
printjson(
  db.ordenes.find({
    canal_venta: 'Web',
    total_orden: { $gt: 500, $lt: 1500 }
  }).limit(10).toArray()
);


// Consulta 9: Expresiones regulares ($regex)
// Busca todos los clientes cuyo correo electrónico (email) pertenezca al
// dominio '@example.net' (sin distinguir mayúsculas o minúsculas).
print("=== Consulta 9: Clientes con dominio @example.net ===");
printjson(
  db.clientes.find({
    email: { $regex: '@example\\.net$', $options: 'i' }
  }).limit(10).toArray()
);


// Consulta 10: Paginación y Top-N básico
// Obtén las 10 órdenes con mayor tiempo_entrega_dias, mostrando _id,
// canal_venta, estado y tiempo_entrega_dias.
print("=== Consulta 10: Top 10 órdenes con mayor tiempo de entrega ===");
printjson(
  db.ordenes.find(
    {},
    { _id: 1, canal_venta: 1, estado: 1, tiempo_entrega_dias: 1 }
  ).sort({ tiempo_entrega_dias: -1 }).limit(10).toArray()
);


// ============================================================================
// NIVEL 2: MEDIO (Consultas en Arreglos, Fechas y Pipelines de Agregación Básicos)
// ============================================================================

// Consulta 11: Filtrado de fechas con ISODate
// Encuentra todas las órdenes realizadas durante el primer trimestre del año 2026
// (entre 2026-01-01 y 2026-03-31), mostrando el total de órdenes encontradas.
print("=== Consulta 11: Órdenes Q1 2026 ===");
printjson({
  total_q1_2026: db.ordenes.countDocuments({
    fecha_orden: {
      $gte: ISODate('2026-01-01T00:00:00.000Z'),
      $lte: ISODate('2026-03-31T23:59:59.999Z')
    }
  }),
  muestra: db.ordenes.find({
    fecha_orden: {
      $gte: ISODate('2026-01-01T00:00:00.000Z'),
      $lte: ISODate('2026-03-31T23:59:59.999Z')
    }
  }).limit(5).toArray()
});


// Consulta 12: Consultas sobre arreglos con $size
// Identifica las órdenes que contienen exactamente 3 productos distintos en su
// arreglo items y cuyo método de pago sea 'Tarjeta'.
print("=== Consulta 12: Órdenes con 3 ítems y pago con Tarjeta ===");
printjson(
  db.ordenes.find({
    items: { $size: 3 },
    metodo_pago: 'Tarjeta'
  }).limit(10).toArray()
);


// Consulta 13: Uso de $elemMatch en ítems de orden
// Busca las órdenes donde al menos un ítem dentro de items tenga una cantidad
// mayor o igual a 5 unidades y un precio_unit superior a 100.
print("=== Consulta 13: Órdenes con ítem cantidad >= 5 y precio_unit > 100 ===");
printjson(
  db.ordenes.find({
    items: {
      $elemMatch: {
        cantidad: { $gte: 5 },
        precio_unit: { $gt: 100 }
      }
    }
  }).limit(10).toArray()
);


// Consulta 14: Agregación básica — Ventas por canal y estado
// Utiliza aggregate() para calcular el número total de órdenes, el ingreso total
// ($sum de total_orden) y el ticket promedio ($avg) agrupados por canal_venta y estado.
print("=== Consulta 14: Ventas por canal y estado ===");
printjson(
  db.ordenes.aggregate([
    {
      $group: {
        _id: { canal_venta: '$canal_venta', estado: '$estado' },
        total_ordenes: { $sum: 1 },
        ingreso_total: { $sum: '$total_orden' },
        ticket_promedio: { $avg: '$total_orden' }
      }
    },
    { $sort: { '_id.canal_venta': 1, ingreso_total: -1 } }
  ]).toArray()
);


// Consulta 15: Distribución geográfica de clientes
// Agrupa la colección clientes por direccion.pais y segmento para obtener el
// conteo de clientes en cada combinación, ordenado de mayor a menor cantidad.
print("=== Consulta 15: Distribución geográfica de clientes ===");
printjson(
  db.clientes.aggregate([
    {
      $group: {
        _id: { pais: '$direccion.pais', segmento: '$segmento' },
        cantidad_clientes: { $sum: 1 }
      }
    },
    { $sort: { cantidad_clientes: -1 } },
    { $limit: 15 }
  ]).toArray()
);


// Consulta 16: Descomposición de arreglos con $unwind
// Descompone el arreglo items de las órdenes (excluyendo las 'Cancelada') para
// calcular las 10 referencias (id_producto) más vendidas según la suma total de cantidad.
print("=== Consulta 16: Top 10 productos más vendidos ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.id_producto',
        unidades_vendidas: { $sum: '$items.cantidad' }
      }
    },
    { $sort: { unidades_vendidas: -1 } },
    { $limit: 10 }
  ]).toArray()
);


// Consulta 17: Tiempos de entrega por método de pago
// Calcula el tiempo de entrega mínimo, promedio y máximo (tiempo_entrega_dias)
// por cada metodo_pago, considerando únicamente órdenes entregadas (no canceladas).
print("=== Consulta 17: Tiempos de entrega por método de pago ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
      $group: {
        _id: '$metodo_pago',
        entrega_min_dias: { $min: '$tiempo_entrega_dias' },
        entrega_prom_dias: { $avg: '$tiempo_entrega_dias' },
        entrega_max_dias: { $max: '$tiempo_entrega_dias' }
      }
    },
    { $sort: { entrega_prom_dias: 1 } }
  ]).toArray()
);


// Consulta 18: Auditoría de calidad de datos en reseñas
// Calcula qué porcentaje de las órdenes totales tienen el campo resena en null
// frente a las que sí tienen una reseña registrada (usa $cond dentro de $group).
print("=== Consulta 18: Auditoría de reseñas ===");
printjson(
  db.ordenes.aggregate([
    {
      $group: {
        _id: null,
        total_ordenes: { $sum: 1 },
        sin_resena: { $sum: { $cond: [{ $eq: ['$resena', null] }, 1, 0] } },
        con_resena: { $sum: { $cond: [{ $ne: ['$resena', null] }, 1, 0] } }
      }
    },
    {
      $project: {
        _id: 0,
        total_ordenes: 1,
        sin_resena: 1,
        con_resena: 1,
        pct_sin_resena: { $round: [{ $multiply: [{ $divide: ['$sin_resena', '$total_ordenes'] }, 100] }, 2] },
        pct_con_resena: { $round: [{ $multiply: [{ $divide: ['$con_resena', '$total_ordenes'] }, 100] }, 2] }
      }
    }
  ]).toArray()
);


// Consulta 19: Antigüedad de clientes por año de registro
// Extrae el año de fecha_registro ($year) en la colección clientes y cuenta
// cuántos clientes se registraron por año, ordenando cronológicamente.
print("=== Consulta 19: Clientes registrados por año ===");
printjson(
  db.clientes.aggregate([
    {
      $group: {
        _id: { $year: '$fecha_registro' },
        clientes_registrados: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]).toArray()
);


// Consulta 20: Valorización de inventario por categoría
// Calcula el stock total disponible y el número de SKUs distintos por categoria
// en productos, filtrando solo categorías con más de 500 unidades en stock.
print("=== Consulta 20: Inventario por categoría (stock > 500) ===");
printjson(
  db.productos.aggregate([
    {
      $group: {
        _id: '$categoria',
        stock_total: { $sum: '$stock' },
        skus_distintos: { $sum: 1 }
      }
    },
    { $match: { stock_total: { $gt: 500 } } },
    { $sort: { stock_total: -1 } }
  ]).toArray()
);


// ============================================================================
// NIVEL 3: ALTO (Cruces con $lookup, Limpieza de Tipos y Análisis Multidimensional)
// ============================================================================

// Consulta 21: Limpieza de precio_base y cálculo de valor real de inventario
// En productos, precio_base está como texto con símbolo $ (ej. "$47.38").
// Limpia el símbolo $, conviértelo a número ($toDouble) y calcula el valor
// monetario total del inventario (precio_numerico * stock) por categoria.
print("=== Consulta 21: Valor real de inventario por categoría ===");
printjson(
  db.productos.aggregate([
    {
      $addFields: {
        precio_numerico: {
          $convert: {
            input: { $replaceAll: { input: '$precio_base', find: { $literal: '$' }, replacement: '' } },
            to: 'double',
            onError: 0,
            onNull: 0
          }
        }
      }
    },
    {
      $group: {
        _id: '$categoria',
        valor_inventario: { $sum: { $multiply: ['$precio_numerico', '$stock'] } },
        stock_total: { $sum: '$stock' }
      }
    },
    { $sort: { valor_inventario: -1 } }
  ]).toArray()
);


// Consulta 22: Cruce $lookup entre Órdenes y Clientes
// Une ordenes con clientes (id_cliente -> _id) para calcular el gasto total
// acumulado y la cantidad de órdenes por segmento de cliente, excluyendo 'Cancelada'.
print("=== Consulta 22: Gasto total y órdenes por segmento ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
      $lookup: {
        from: 'clientes',
        localField: 'id_cliente',
        foreignField: '_id',
        as: 'cliente'
      }
    },
    { $unwind: '$cliente' },
    {
      $group: {
        _id: '$cliente.segmento',
        gasto_total: { $sum: '$total_orden' },
        cantidad_ordenes: { $sum: 1 }
      }
    },
    { $sort: { gasto_total: -1 } }
  ]).toArray()
);


// Consulta 23: Ingresos reales por Categoría de Producto
// Realiza un $unwind de ordenes.items, haz un $lookup hacia productos
// (items.id_producto -> _id) y calcula los ingresos brutos (cantidad * precio_unit)
// y unidades vendidas por categoria y marca.
print("=== Consulta 23: Ingresos por categoría y marca (Top 15) ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'productos',
        localField: 'items.id_producto',
        foreignField: '_id',
        as: 'producto'
      }
    },
    { $unwind: '$producto' },
    {
      $group: {
        _id: { categoria: '$producto.categoria', marca: '$producto.marca' },
        ingresos_brutos: {
          $sum: {
            $multiply: [
              { $convert: { input: '$items.cantidad', to: 'double', onError: 0, onNull: 0 } },
              { $convert: { input: '$items.precio_unit', to: 'double', onError: 0, onNull: 0 } }
            ]
          }
        },
        unidades_vendidas: { $sum: { $convert: { input: '$items.cantidad', to: 'double', onError: 0, onNull: 0 } } }
      }
    },
    { $sort: { ingresos_brutos: -1 } },
    { $limit: 15 }
  ]).toArray()
);


// Consulta 24: Top 10 Clientes VIP (Pareto de ingresos)
// Identifica los 10 clientes con mayor facturación histórica (órdenes válidas),
// mostrando _id, nombre, email, direccion.pais, número de órdenes, ticket promedio y gasto total.
print("=== Consulta 24: Top 10 Clientes VIP ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
      $group: {
        _id: '$id_cliente',
        numero_ordenes: { $sum: 1 },
        ticket_promedio: { $avg: '$total_orden' },
        gasto_total: { $sum: '$total_orden' }
      }
    },
    { $sort: { gasto_total: -1 } },
    { $limit: 10 },
    {
      $lookup: {
        from: 'clientes',
        localField: '_id',
        foreignField: '_id',
        as: 'cliente'
      }
    },
    { $unwind: '$cliente' },
    {
      $project: {
        _id: 1,
        nombre: '$cliente.nombre',
        email: '$cliente.email',
        pais: '$cliente.direccion.pais',
        numero_ordenes: 1,
        ticket_promedio: { $round: ['$ticket_promedio', 2] },
        gasto_total: { $round: ['$gasto_total', 2] }
      }
    }
  ]).toArray()
);


// Consulta 25: Detección de discrepancias de precios (precio_unit vs precio_base)
// Cruza ordenes (desempaquetando items) con productos, convierte precio_base a número
// y detecta los ítems vendidos donde precio_unit difiere en más de un 20% respecto al precio_base.
print("=== Consulta 25: Discrepancias de precio > 20% (Top 10) ===");
printjson(
  db.ordenes.aggregate([
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'productos',
        localField: 'items.id_producto',
        foreignField: '_id',
        as: 'producto'
      }
    },
    { $unwind: '$producto' },
    {
      $addFields: {
        precio_base_num: {
          $convert: {
            input: { $replaceAll: { input: '$producto.precio_base', find: { $literal: '$' }, replacement: '' } },
            to: 'double',
            onError: 0,
            onNull: 0
          }
        }
      }
    },
    { $match: { precio_base_num: { $gt: 0 } } },
    {
      $addFields: {
        diff_pct: {
          $abs: {
            $divide: [
              { $subtract: [{ $convert: { input: '$items.precio_unit', to: 'double', onError: 0, onNull: 0 } }, '$precio_base_num'] },
              '$precio_base_num'
            ]
          }
        }
      }
    },
    { $match: { diff_pct: { $gt: 0.20 } } },
    {
      $project: {
        _id: 0,
        id_orden: '$_id',
        id_producto: '$items.id_producto',
        sku: '$producto.sku',
        precio_base: '$precio_base_num',
        precio_unit: '$items.precio_unit',
        diff_pct: { $round: [{ $multiply: ['$diff_pct', 100] }, 2] }
      }
    },
    { $limit: 10 }
  ]).toArray()
);


// Consulta 26: Análisis de productos sin rotación (Left Anti-Join)
// Utiliza $lookup desde productos hacia ordenes para identificar todos los productos
// (_id, sku, nombre, categoria, stock) que nunca han sido incluidos en ninguna orden.
print("=== Consulta 26: Productos sin rotación ===");
printjson(
  db.productos.aggregate([
    {
      $lookup: {
        from: 'ordenes',
        localField: '_id',
        foreignField: 'items.id_producto',
        as: 'ordenes_asociadas'
      }
    },
    { $match: { ordenes_asociadas: { $size: 0 } } },
    { $project: { _id: 1, sku: 1, nombre: 1, categoria: 1, stock: 1 } }
  ]).toArray()
);


// Consulta 27: Tasa de cancelación por país y canal de venta
// Une ordenes con clientes y calcula, para cada direccion.pais y canal_venta,
// el total de órdenes, el total de órdenes 'Cancelada' y el porcentaje de cancelación.
print("=== Consulta 27: Tasa de cancelación por país y canal (Top 15) ===");
printjson(
  db.ordenes.aggregate([
    {
      $lookup: {
        from: 'clientes',
        localField: 'id_cliente',
        foreignField: '_id',
        as: 'cliente'
      }
    },
    { $unwind: '$cliente' },
    {
      $group: {
        _id: { pais: '$cliente.direccion.pais', canal_venta: '$canal_venta' },
        total_ordenes: { $sum: 1 },
        total_canceladas: {
          $sum: { $cond: [{ $eq: ['$estado', 'Cancelada'] }, 1, 0] }
        }
      }
    },
    {
      $project: {
        _id: 1,
        total_ordenes: 1,
        total_canceladas: 1,
        pct_cancelacion: {
          $round: [{ $multiply: [{ $divide: ['$total_canceladas', '$total_ordenes'] }, 100] }, 2]
        }
      }
    },
    { $sort: { pct_cancelacion: -1, total_ordenes: -1 } },
    { $limit: 15 }
  ]).toArray()
);


// Consulta 28: Análisis de estacionalidad mensual (Series de Tiempo)
// Agrupa las órdenes válidas por año y mes ($dateToString con formato "%Y-%m" sobre fecha_orden),
// calculando ingresos totales, número de órdenes y clientes únicos ($addToSet + $size) por mes.
print("=== Consulta 28: Estacionalidad mensual ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$fecha_orden' } },
        ingresos_totales: { $sum: '$total_orden' },
        numero_ordenes: { $sum: 1 },
        clientes_set: { $addToSet: '$id_cliente' }
      }
    },
    {
      $project: {
        _id: 1,
        ingresos_totales: { $round: ['$ingresos_totales', 2] },
        numero_ordenes: 1,
        clientes_unicos: { $size: '$clientes_set' }
      }
    },
    { $sort: { _id: 1 } }
  ]).toArray()
);


// Consulta 29: Perfilamiento físico de envíos por categoría
// Calcula el peso total enviado (items.cantidad * productos.atributos.peso_kg)
// y el tiempo promedio de entrega por categoria de producto.
print("=== Consulta 29: Perfilamiento físico de envíos por categoría ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'productos',
        localField: 'items.id_producto',
        foreignField: '_id',
        as: 'producto'
      }
    },
    { $unwind: '$producto' },
    {
      $group: {
        _id: '$producto.categoria',
        peso_total_kg: {
          $sum: { $multiply: ['$items.cantidad', '$producto.atributos.peso_kg'] }
        },
        tiempo_entrega_promedio: { $avg: '$tiempo_entrega_dias' }
      }
    },
    {
      $project: {
        _id: 1,
        peso_total_kg: { $round: ['$peso_total_kg', 2] },
        tiempo_entrega_promedio: { $round: ['$tiempo_entrega_promedio', 2] }
      }
    },
    { $sort: { peso_total_kg: -1 } }
  ]).toArray()
);


// Consulta 30: Consultas multifacéticas con $facet
// En una sola ejecución sobre ordenes, utiliza $facet para obtener simultáneamente:
// (a) Top 5 métodos de pago por ingreso,
// (b) Distribución de órdenes por estado, y
// (c) Estadísticas generales (mínimo, promedio, máximo y $stdDevPop) de total_orden.
print("=== Consulta 30: Análisis multifacético ($facet) ===");
printjson(
  db.ordenes.aggregate([
    {
      $facet: {
        top_metodos_pago: [
          { $group: { _id: '$metodo_pago', ingreso_total: { $sum: '$total_orden' } } },
          { $sort: { ingreso_total: -1 } },
          { $limit: 5 }
        ],
        distribucion_estados: [
          { $group: { _id: '$estado', total: { $sum: 1 } } },
          { $sort: { total: -1 } }
        ],
        estadisticas_generales: [
          {
            $group: {
              _id: null,
              min_total: { $min: '$total_orden' },
              prom_total: { $avg: '$total_orden' },
              max_total: { $max: '$total_orden' },
              desv_std: { $stdDevPop: '$total_orden' }
            }
          }
        ]
      }
    }
  ]).toArray()
);


// ============================================================================
// NIVEL 4: MUY ALTO (Analítica Avanzada, Funciones de Ventana, RFM y ML)
// ============================================================================

// Consulta 31: Funciones de ventana ($setWindowFields) — Ingresos acumulados y ranking
// Calcula los ingresos mensuales totales y utiliza $setWindowFields para obtener:
// (a) el acumulado histórico móvil (running total) de ingresos y
// (b) el promedio móvil de ventas de los últimos 3 meses.
print("=== Consulta 31: Ingresos acumulados y promedio móvil 3M ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$fecha_orden' } },
        ingresos_mes: { $sum: '$total_orden' }
      }
    },
    {
      $setWindowFields: {
        sortBy: { _id: 1 },
        output: {
          acumulado_historico: {
            $sum: '$ingresos_mes',
            window: { documents: ['unbounded', 'current'] }
          },
          promedio_movil_3m: {
            $avg: '$ingresos_mes',
            window: { documents: [-2, 0] }
          }
        }
      }
    },
    { $sort: { _id: 1 } }
  ]).toArray()
);


// Consulta 32: Ranking de productos dentro de cada categoría ($denseRank)
// Calcula el ingreso total por producto y utiliza $setWindowFields particionando por categoria
// para asignar un ranking ($denseRank) y el porcentaje que representa sobre el total de su categoría.
print("=== Consulta 32: Ranking de productos por categoría ($denseRank) ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.id_producto',
        ingreso_producto: {
          $sum: {
            $multiply: [
              { $convert: { input: '$items.cantidad', to: 'double', onError: 0, onNull: 0 } },
              { $convert: { input: '$items.precio_unit', to: 'double', onError: 0, onNull: 0 } }
            ]
          }
        }
      }
    },
    {
      $lookup: {
        from: 'productos',
        localField: '_id',
        foreignField: '_id',
        as: 'prod'
      }
    },
    { $unwind: '$prod' },
    {
      $project: {
        _id: 1,
        nombre: '$prod.nombre',
        categoria: '$prod.categoria',
        ingreso_producto: 1
      }
    },
    {
      $setWindowFields: {
        partitionBy: '$categoria',
        sortBy: { ingreso_producto: -1 },
        output: {
          ranking_categoria: { $denseRank: {} },
          total_categoria: {
            $sum: '$ingreso_producto',
            window: { documents: ['unbounded', 'unbounded'] }
          }
        }
      }
    },
    {
      $addFields: {
        pct_categoria: {
          $round: [{ $multiply: [{ $divide: ['$ingreso_producto', '$total_categoria'] }, 100] }, 2]
        }
      }
    },
    { $match: { ranking_categoria: { $lte: 3 } } },
    { $sort: { categoria: 1, ranking_categoria: 1 } }
  ]).toArray()
);


// Consulta 33: Segmentación de Clientes RFM (Recency, Frequency, Monetary)
// Sobre órdenes válidas calcula para cada cliente: Recency (días desde última compra hasta fecha máxima
// usando $dateDiff), Frequency (órdenes) y Monetary (gasto total), y clasifica en Alto, Medio, Bajo ($bucket/$switch).
print("=== Consulta 33: Segmentación RFM (Muestra Top 15 por Monetary) ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
      $setWindowFields: {
        output: {
          fecha_max_global: { $max: '$fecha_orden' }
        }
      }
    },
    {
      $group: {
        _id: '$id_cliente',
        ultima_compra: { $max: '$fecha_orden' },
        fecha_ref: { $max: '$fecha_max_global' },
        frequency: { $sum: 1 },
        monetary: { $sum: '$total_orden' }
      }
    },
    {
      $addFields: {
        recency_dias: {
          $dateDiff: { startDate: '$ultima_compra', endDate: '$fecha_ref', unit: 'day' }
        }
      }
    },
    {
      $addFields: {
        segmento_rfm: {
          $switch: {
            branches: [
              { case: { $and: [{ $lte: ['$recency_dias', 60] }, { $gte: ['$frequency', 5] }, { $gte: ['$monetary', 2000] }] }, then: 'Alto' },
              { case: { $and: [{ $lte: ['$recency_dias', 180] }, { $gte: ['$frequency', 2] }] }, then: 'Medio' }
            ],
            default: 'Bajo'
          }
        }
      }
    },
    { $sort: { monetary: -1 } },
    { $limit: 15 }
  ]).toArray()
);


// Consulta 34: Análisis de Cohortes de Retención por Año de Registro
// Cruza clientes y ordenes para agrupar clientes por año de registro (cohorte) y calcular
// cuántos clientes de esa cohorte realizaron compras en cada año calendario posterior.
print("=== Consulta 34: Cohortes de retención por año de registro ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
      $lookup: {
        from: 'clientes',
        localField: 'id_cliente',
        foreignField: '_id',
        as: 'cliente'
      }
    },
    { $unwind: '$cliente' },
    {
      $group: {
        _id: {
          cohorte_registro: { $year: '$cliente.fecha_registro' },
          anio_compra: { $year: '$fecha_orden' }
        },
        clientes_activos: { $addToSet: '$id_cliente' }
      }
    },
    {
      $project: {
        _id: 0,
        cohorte_registro: '$_id.cohorte_registro',
        anio_compra: '$_id.anio_compra',
        clientes_unicos: { $size: '$clientes_activos' }
      }
    },
    { $sort: { cohorte_registro: 1, anio_compra: 1 } },
    { $limit: 20 }
  ]).toArray()
);


// Consulta 35: Market Basket Analysis (Pares de productos comprados juntos)
// En órdenes con 2 o más ítems distintos, genera combinaciones de pares de id_producto
// comprados en la misma orden ($reduce o doble $unwind con prodA < prodB) para hallar los 10 pares más frecuentes.
print("=== Consulta 35: Market Basket Analysis (Top 10 pares) ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' }, 'items.1': { $exists: true } } },
    { $project: { itemsA: '$items.id_producto', itemsB: '$items.id_producto' } },
    { $unwind: '$itemsA' },
    { $unwind: '$itemsB' },
    { $match: { $expr: { $lt: ['$itemsA', '$itemsB'] } } },
    {
      $group: {
        _id: { prodA: '$itemsA', prodB: '$itemsB' },
        frecuencia: { $sum: 1 }
      }
    },
    { $sort: { frecuencia: -1 } },
    { $limit: 10 }
  ]).toArray()
);


// Consulta 36: Tiempo promedio entre compras sucesivas por cliente (Inter-purchase Time)
// Ordena las compras de cada cliente cronológicamente y usa $setWindowFields con $shift
// para obtener la fecha de la orden anterior, calculando el promedio de días entre compras.
print("=== Consulta 36: Tiempo promedio entre compras sucesivas (Top 10) ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
      $setWindowFields: {
        partitionBy: '$id_cliente',
        sortBy: { fecha_orden: 1 },
        output: {
          fecha_anterior: {
            $shift: { output: '$fecha_orden', by: -1 }
          }
        }
      }
    },
    { $match: { fecha_anterior: { $ne: null } } },
    {
      $addFields: {
        dias_entre_compras: {
          $dateDiff: { startDate: '$fecha_anterior', endDate: '$fecha_orden', unit: 'day' }
        }
      }
    },
    {
      $group: {
        _id: '$id_cliente',
        compras_sucesivas: { $sum: 1 },
        promedio_dias_entre_compras: { $avg: '$dias_entre_compras' }
      }
    },
    {
      $project: {
        _id: 1,
        compras_sucesivas: 1,
        promedio_dias_entre_compras: { $round: ['$promedio_dias_entre_compras', 2] }
      }
    },
    { $sort: { compras_sucesivas: -1 } },
    { $limit: 10 }
  ]).toArray()
);


// Consulta 37: Detección de anomalías en órdenes (Z-Score por segmento)
// Calcula la media y desviación estándar de total_orden por segmento de cliente y etiqueta
// como 'Anomalía' aquellas órdenes cuyo total_orden supere en más de 2.5 desviaciones estándar la media.
print("=== Consulta 37: Detección de anomalías Z-Score > 2.5 (Top 10) ===");
printjson(
  db.ordenes.aggregate([
    {
      $lookup: {
        from: 'clientes',
        localField: 'id_cliente',
        foreignField: '_id',
        as: 'cliente'
      }
    },
    { $unwind: '$cliente' },
    {
      $setWindowFields: {
        partitionBy: '$cliente.segmento',
        output: {
          media_segmento: { $avg: '$total_orden' },
          std_segmento: { $stdDevPop: '$total_orden' }
        }
      }
    },
    {
      $addFields: {
        z_score: {
          $cond: [
            { $gt: ['$std_segmento', 0] },
            { $divide: [{ $subtract: ['$total_orden', '$media_segmento'] }, '$std_segmento'] },
            0
          ]
        }
      }
    },
    {
      $addFields: {
        etiqueta: { $cond: [{ $gt: ['$z_score', 2.5] }, 'Anomalía', 'Normal'] }
      }
    },
    { $match: { etiqueta: 'Anomalía' } },
    {
      $project: {
        _id: 1,
        segmento: '$cliente.segmento',
        total_orden: 1,
        media_segmento: { $round: ['$media_segmento', 2] },
        z_score: { $round: ['$z_score', 2] },
        etiqueta: 1
      }
    },
    { $sort: { z_score: -1 } },
    { $limit: 10 }
  ]).toArray()
);


// Consulta 38: Auditoría de integridad referencial y consistencia financiera
// Verifica en un solo pipeline si existen: (a) órdenes cuyo total_orden no coincida con la suma
// de cantidad * precio_unit de sus items (tolerancia > 0.01), y (b) órdenes cuyo id_cliente no exista en clientes.
print("=== Consulta 38: Auditoría de integridad y consistencia ===");
printjson(
  db.ordenes.aggregate([
    {
      $addFields: {
        suma_items: {
          $reduce: {
            input: '$items',
            initialValue: 0,
            in: {
              $add: [
                '$$value',
                {
                  $multiply: [
                    { $convert: { input: '$$this.cantidad', to: 'double', onError: 0, onNull: 0 } },
                    { $convert: { input: '$$this.precio_unit', to: 'double', onError: 0, onNull: 0 } }
                  ]
                }
              ]
            }
          }
        }
      }
    },
    {
      $lookup: {
        from: 'clientes',
        localField: 'id_cliente',
        foreignField: '_id',
        as: 'cliente_doc'
      }
    },
    {
      $facet: {
        inconsistencia_financiera: [
          { $match: { $expr: { $gt: [{ $abs: { $subtract: ['$total_orden', '$suma_items'] } }, 0.01] } } },
          { $count: 'total_ordenes_inconsistentes' }
        ],
        huerfanas_sin_cliente: [
          { $match: { cliente_doc: { $size: 0 } } },
          { $count: 'total_ordenes_huerfanas' }
        ]
      }
    }
  ]).toArray()
);


// Consulta 39: Análisis de elasticidad y descuento implícito
// Para cada producto, compara el precio_unit efectivo frente a su precio_base limpio,
// calculando el descuento promedio otorgado ((precio_base - precio_unit) / precio_base) y su correlación con unidades vendidas.
print("=== Consulta 39: Elasticidad y descuento implícito (Top 15) ===");
printjson(
  db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'productos',
        localField: 'items.id_producto',
        foreignField: '_id',
        as: 'prod'
      }
    },
    { $unwind: '$prod' },
    {
      $addFields: {
        precio_base_num: {
          $convert: {
            input: { $replaceAll: { input: '$prod.precio_base', find: { $literal: '$' }, replacement: '' } },
            to: 'double',
            onError: 0,
            onNull: 0
          }
        }
      }
    },
    { $match: { precio_base_num: { $gt: 0 } } },
    {
      $addFields: {
        descuento_pct: {
          $divide: [
            { $subtract: ['$precio_base_num', { $convert: { input: '$items.precio_unit', to: 'double', onError: 0, onNull: 0 } }] },
            '$precio_base_num'
          ]
        }
      }
    },
    {
      $group: {
        _id: '$items.id_producto',
        nombre: { $first: '$prod.nombre' },
        precio_base: { $first: '$precio_base_num' },
        precio_unit_promedio: { $avg: '$items.precio_unit' },
        descuento_promedio_pct: { $avg: '$descuento_pct' },
        unidades_vendidas: { $sum: '$items.cantidad' }
      }
    },
    {
      $project: {
        _id: 1,
        nombre: 1,
        precio_base: 1,
        precio_unit_promedio: { $round: ['$precio_unit_promedio', 2] },
        descuento_promedio_pct: { $round: [{ $multiply: ['$descuento_promedio_pct', 100] }, 2] },
        unidades_vendidas: 1
      }
    },
    { $sort: { unidades_vendidas: -1 } },
    { $limit: 15 }
  ]).toArray()
);


// Consulta 40: Ingeniería de Características (ABT) para Modelo Predictivo
// Genera un dataset a nivel de cliente (_id) con variables demográficas (segmento, pais, antiguedad_dias),
// transaccionales (total_ordenes, tasa_cancelacion, gasto_total, ticket_promedio, tiempo_entrega_promedio),
// de diversidad (categorias_distintas_compradas, canal_preferido) y churn_flag (1 si >180 días sin comprar, 0 si no).
print("=== Consulta 40: ABT para Modelo Predictivo (Muestra 10 clientes) ===");
printjson(
  db.clientes.aggregate([
    {
      $lookup: {
        from: 'ordenes',
        localField: '_id',
        foreignField: 'id_cliente',
        as: 'ordenes'
      }
    },
    {
      $lookup: {
        from: 'productos',
        localField: 'ordenes.items.id_producto',
        foreignField: '_id',
        as: 'productos_comprados'
      }
    },
    {
      $addFields: {
        total_ordenes: { $size: '$ordenes' },
        ordenes_canceladas: {
          $size: {
            $filter: { input: '$ordenes', as: 'o', cond: { $eq: ['$$o.estado', 'Cancelada'] } }
          }
        },
        ordenes_validas: {
          $filter: { input: '$ordenes', as: 'o', cond: { $ne: ['$$o.estado', 'Cancelada'] } }
        },
        ultima_compra: { $max: '$ordenes.fecha_orden' }
      }
    },
    {
      $addFields: {
        gasto_total: { $sum: '$ordenes_validas.total_orden' },
        ticket_promedio: { $ifNull: [{ $avg: '$ordenes_validas.total_orden' }, 0] },
        tiempo_entrega_promedio: { $ifNull: [{ $avg: '$ordenes_validas.tiempo_entrega_dias' }, 0] },
        tasa_cancelacion: {
          $cond: [
            { $gt: ['$total_ordenes', 0] },
            { $divide: ['$ordenes_canceladas', '$total_ordenes'] },
            0
          ]
        },
        antiguedad_dias: {
          $dateDiff: { startDate: '$fecha_registro', endDate: '$$NOW', unit: 'day' }
        },
        dias_sin_comprar: {
          $cond: [
            { $ne: ['$ultima_compra', null] },
            { $dateDiff: { startDate: '$ultima_compra', endDate: '$$NOW', unit: 'day' } },
            9999
          ]
        },
        canal_preferido: { $ifNull: [{ $arrayElemAt: ['$ordenes.canal_venta', 0] }, 'SinCompras'] }
      }
    },
    {
      $project: {
        _id: 1,
        segmento: 1,
        pais: '$direccion.pais',
        antiguedad_dias: 1,
        total_ordenes: 1,
        tasa_cancelacion: { $round: ['$tasa_cancelacion', 3] },
        gasto_total: { $round: ['$gasto_total', 2] },
        ticket_promedio: { $round: ['$ticket_promedio', 2] },
        tiempo_entrega_promedio: { $round: ['$tiempo_entrega_promedio', 2] },
        categorias_distintas_compradas: { $size: { $setUnion: ['$productos_comprados.categoria', []] } },
        canal_preferido: 1,
        churn_flag: { $cond: [{ $gt: ['$dias_sin_comprar', 180] }, 1, 0] }
      }
    },
    { $limit: 10 }
  ]).toArray()
);
