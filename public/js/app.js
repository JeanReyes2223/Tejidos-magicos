let catalogo = [];

const imagenesPorId = {
  1: "img/peluche1.jpg",
  2: "img/peluche2.jpg",
  3: "img/peluche3.jpg",
  4: "img/peluche4.jpg",
  5: "img/peluche5.jpg",
  6: "img/peluche6.jpg",
  7: "img/peluche7.jpg",
  8: "img/peluche8.jpg",
  9: "img/peluche9.jpg",
  10: "img/peluche1.jpg",
  11: "img/peluche2.jpg"
};

let carrito = [];

function calcularSubtotalItem(precio, cantidad) {
  return precio * cantidad;
}

const aplicarDescuento = (total, porcentaje) => {
  return total - (total * (porcentaje / 100));
};

function agregarAlCarrito(idProducto) {
  const productoEncontrado = catalogo.find(p => p.id === idProducto);
  if (!productoEncontrado) return;

  const itemEnCarrito = carrito.find(item => item.id === idProducto);
  if (itemEnCarrito) {
    itemEnCarrito.cantidad++;
  } else {
    carrito.push({ ...productoEncontrado, cantidad: 1 });
  }

  renderizarCarrito();
}

function cambiarCantidad(idProducto, nuevaCantidad) {
  const cant = parseInt(nuevaCantidad);
  if (cant <= 0) {
    eliminarDelCarrito(idProducto);
    return;
  }
  const item = carrito.find(i => i.id === idProducto);
  if (item) {
    item.cantidad = cant;
    renderizarCarrito();
  }
}

function eliminarDelCarrito(idProducto) {
  carrito = carrito.filter(item => item.id !== idProducto);
  renderizarCarrito();
}

function renderizarCarrito() {
  const carritoVacio = document.getElementById("carrito-vacio");
  const tablaContainer = document.getElementById("tabla-carrito-container");
  const tbody = document.getElementById("items-carrito");
  const subtotalElem = document.getElementById("subtotal-general");
  const descuentoInfo = document.getElementById("descuento-info");
  const totalFinalElem = document.getElementById("total-final");

  if (!carritoVacio || !tablaContainer) return;

  if (carrito.length === 0) {
    carritoVacio.style.display = "block";
    tablaContainer.style.display = "none";
    return;
  }

  carritoVacio.style.display = "none";
  tablaContainer.style.display = "block";
  tbody.innerHTML = "";

  let subtotalGeneral = 0;
  let totalUnidades = 0;

  carrito.forEach(item => {
    const subtotalItem = calcularSubtotalItem(item.precio, item.cantidad);
    subtotalGeneral += subtotalItem;
    totalUnidades += item.cantidad;

    const tr = document.createElement("tr");
    tr.style.borderBottom = "1px solid #f3d5c8";
    tr.innerHTML = `
      <td style="padding: 0.8rem;"><strong>${item.nombre}</strong></td>
      <td style="padding: 0.8rem;">$${Number(item.precio).toFixed(2)}</td>
      <td style="padding: 0.8rem;">
        <input type="number" min="1" value="${item.cantidad}" onchange="cambiarCantidad(${item.id}, this.value)" style="width: 50px; padding: 0.3rem;">
      </td>
      <td style="padding: 0.8rem;">$${subtotalItem.toFixed(2)}</td>
      <td style="padding: 0.8rem;">
        <button onclick="eliminarDelCarrito(${item.id})" style="background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer; padding: 0.3rem 0.6rem;">✕</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  let totalFinal = subtotalGeneral;
  if (totalUnidades >= 3) {
    totalFinal = aplicarDescuento(subtotalGeneral, 10);
    descuentoInfo.innerHTML = "🎁 ¡Felicidades! Se aplicó un 10% de descuento especial por llevar 3 o más artículos.";
  } else {
    descuentoInfo.innerHTML = "";
  }

  subtotalElem.textContent = `$${subtotalGeneral.toFixed(2)}`;
  totalFinalElem.textContent = `$${totalFinal.toFixed(2)}`;
}

// ============================================================================
// COMPONENTE REACTIVO CON VUE 3 - FILTRO Y BUSCADOR DE CATÁLOGO
// ============================================================================
function inicializarFiltroVue() {
  const mountEl = document.getElementById("vue-filtro-catalogo");
  if (!mountEl || typeof Vue === "undefined") return;

  const { createApp } = Vue;

  createApp({
    data() {
      return {
        // Productos obtenidos desde /api/menu
        productos: [],
        // Categoría seleccionada actualmente en los botones
        categoriaSeleccionada: "Todas",
        // Texto escrito en el buscador en tiempo real
        busqueda: "",
        // Estado mientras consulta la API
        cargando: true
      };
    },
    computed: {
      // Construye la lista única de categorías disponibles
      categoriasDisponibles() {
        const categorias = this.productos
          .map(prod => prod.categoria)
          .filter(Boolean);
        return ["Todas", ...new Set(categorias)];
      },
      // Filtra por categoría y por nombre o descripción
      productosFiltrados() {
        const termino = this.busqueda.trim().toLowerCase();

        return this.productos.filter(prod => {
          const coincideCategoria =
            this.categoriaSeleccionada === "Todas" ||
            prod.categoria === this.categoriaSeleccionada;

          const coincideTexto =
            !termino ||
            (prod.nombre && prod.nombre.toLowerCase().includes(termino)) ||
            (prod.descripcion && prod.descripcion.toLowerCase().includes(termino));

          return coincideCategoria && coincideTexto;
        });
      }
    },
    watch: {
      // Sincroniza las tarjetas del catálogo renderizadas en #catalogo-container
      productosFiltrados: {
        handler(listaFiltrada) {
          this.sincronizarTarjetasDOM(listaFiltrada);
        },
        deep: true
      }
    },
    methods: {
      async cargarProductosDesdeApi() {
        try {
          const res = await fetch("/api/menu");
          const datos = await res.json();
          this.productos = Array.isArray(datos) ? datos : [];
        } catch (err) {
          console.error("Error al obtener productos en Vue:", err);
        } finally {
          this.cargando = false;
          this.$nextTick(() => {
            this.sincronizarTarjetasDOM(this.productosFiltrados);
          });
        }
      },
      seleccionarCategoria(categoria) {
        this.categoriaSeleccionada = categoria;
      },
      limpiarFiltros() {
        this.categoriaSeleccionada = "Todas";
        this.busqueda = "";
      },
      sincronizarTarjetasDOM(listaFiltrada) {
        const contenedorCatalogo = document.getElementById("catalogo-container");
        if (!contenedorCatalogo) return;

        const idsVisibles = new Set(listaFiltrada.map(p => Number(p.id)));
        const columnas = contenedorCatalogo.querySelectorAll(":scope > article");

        columnas.forEach((columna, indice) => {
          const btnAnadir = columna.querySelector('button[onclick*="agregarAlCarrito"]');
          let idProducto = indice + 1;

          if (btnAnadir) {
            const match = btnAnadir.getAttribute("onclick").match(/agregarAlCarrito\((\d+)\)/);
            if (match) idProducto = Number(match[1]);
          }

          columna.style.display = idsVisibles.has(idProducto) ? "" : "none";
        });
      }
    },
    mounted() {
      this.cargarProductosDesdeApi();
    }
  }).mount("#vue-filtro-catalogo");
}

async function cargarCatalogo(contenedor) {
  if (!contenedor) return;

  const res = await fetch('/api/menu');
  const datos = await res.json();

  catalogo = datos.map((prod, idx) => ({
    ...prod,
    precio: Number(prod.precio),
    img: prod.img || imagenesPorId[prod.id] || `img/peluche${(idx % 9) + 1}.jpg`
  }));

  console.log("%c 🧶 TEJIDOS MÁGICOS - CATÁLOGO CARGADO ", "background: #e07a5f; color: #fff; font-size: 14px; font-weight: bold; padding: 4px;");
  console.table(catalogo);

  contenedor.innerHTML = "";
  catalogo.forEach(prod => {
    const columna = document.createElement("article");
    columna.className = "col-12 col-md-6 col-lg-4";
    columna.innerHTML = `
      <div class="card producto img-container h-100">
        <img src="${prod.img}" class="card-img-top" alt="${prod.nombre}">
        <div class="card-body d-flex flex-column justify-content-between">
          <div>
            <h3 class="card-title h5">${prod.nombre}</h3>
            <p class="card-text">${prod.descripcion}</p>
            <strong class="d-block mb-2" style="color: #e07a5f;">Precio: $${prod.precio.toFixed(2)}</strong>
          </div>
          <div class="d-flex gap-2 mt-2">
            <button type="button" class="btn btn-outline-secondary btn-sm flex-fill"
              data-bs-toggle="modal"
              data-bs-target="#modalProducto"
              data-nombre="${prod.nombre}"
              data-descripcion="${prod.descripcion}"
              data-img="${prod.img}"
              data-precio="$${prod.precio.toFixed(2)}">
              Ver detalle
            </button>
            <button type="button" onclick="agregarAlCarrito(${prod.id})" class="btn btn-sm flex-fill" style="background-color: #e07a5f; color: white; font-weight: bold;">
              + Añadir
            </button>
          </div>
        </div>
      </div>
    `;
    contenedor.appendChild(columna);
  });

  const tarjetasProductos = contenedor.querySelectorAll('.img-container');
  tarjetasProductos.forEach((tarjeta) => {
    tarjeta.addEventListener('mouseover', () => {
      tarjeta.classList.add('resaltado');
    });
    tarjeta.addEventListener('mouseout', () => {
      tarjeta.classList.remove('resaltado');
    });
  });

  // Inicializa o reaplica el filtro reactivo de Vue una vez renderizadas las tarjetas
  inicializarFiltroVue();
}

// Objeto de audio de éxito (Lab 6)
const sonidoExito = new Audio('audio/exito.mp3');

document.addEventListener("DOMContentLoaded", () => {

  // Menú hamburguesa (Lab 6)
  const botonMenu = document.querySelector('.menu-toggle');
  const navLista = document.querySelector('nav ul');

  if (botonMenu && navLista) {
    botonMenu.addEventListener('click', () => {
      navLista.classList.toggle('activo');
    });
  }

  const contenedor = document.getElementById("catalogo-container");
  const btnVaciar = document.getElementById("btn-vaciar");

  cargarCatalogo(contenedor);

  const modalProducto = document.getElementById('modalProducto');
  if (modalProducto) {
    modalProducto.addEventListener('show.bs.modal', (event) => {
      const boton = event.relatedTarget;
      if (!boton) return;

      const nombre = boton.getAttribute('data-nombre') || 'Producto';
      const descripcion = boton.getAttribute('data-descripcion') || '';
      const img = boton.getAttribute('data-img') || '';
      const precio = boton.getAttribute('data-precio') || '';

      modalProducto.querySelector('#modalProductoLabel').textContent = nombre;
      modalProducto.querySelector('#modalProductoDesc').textContent = descripcion;
      modalProducto.querySelector('#modalProductoPrecio').textContent = precio;

      const imgElem = modalProducto.querySelector('#modalProductoImg');
      if (imgElem) {
        imgElem.src = img;
        imgElem.alt = nombre;
      }
    });
  }

  if (btnVaciar) {
    btnVaciar.addEventListener("click", () => {
      carrito = [];
      renderizarCarrito();
    });
  }

  const selectProducto = document.querySelector('#producto');
  const grupoEspecificar = document.querySelector('#grupo-especificar');

  function actualizarCampoCondicional() {
    if (selectProducto && grupoEspecificar) {
      if (selectProducto.value === 'personalizado') {
        grupoEspecificar.style.display = 'flex';
      } else {
        grupoEspecificar.style.display = 'none';
      }
    }
  }

  if (selectProducto) {
    actualizarCampoCondicional();
    selectProducto.addEventListener('change', actualizarCampoCondicional);
  }

  const formContacto = document.querySelector('.contact-form');
  let mensajeFeedback = document.querySelector('#form-mensaje');

  if (formContacto && !mensajeFeedback) {
    mensajeFeedback = document.createElement('p');
    mensajeFeedback.id = 'form-mensaje';
    formContacto.appendChild(mensajeFeedback);
  }

  if (formContacto) {
    const btnSubmit = formContacto.querySelector('button[type="submit"]');
    const textoOriginalBoton = btnSubmit ? btnSubmit.textContent : 'Enviar Mensaje';

    formContacto.addEventListener('submit', async (event) => {
      event.preventDefault();

      const nombreInput = document.querySelector('#nombre') ? document.querySelector('#nombre').value.trim() : '';
      const emailInput = document.querySelector('#email') ? document.querySelector('#email').value.trim() : '';
      const productoInput = document.querySelector('#producto') ? document.querySelector('#producto').value : '';
      const especificacionInput = document.querySelector('#especificacion') ? document.querySelector('#especificacion').value.trim() : '';
      const regaloSeleccionado = document.querySelector('input[name="regalo"]:checked') ? document.querySelector('input[name="regalo"]:checked').value : 'No';
      const mensajeInput = document.querySelector('#mensaje') ? document.querySelector('#mensaje').value.trim() : '';

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!nombreInput || !emailInput || !mensajeInput) {
        mensajeFeedback.textContent = 'Por favor, completa tu nombre, correo y mensaje.';
        mensajeFeedback.classList.remove('exito');
        mensajeFeedback.classList.add('error');
        return;
      }

      if (!emailRegex.test(emailInput)) {
        mensajeFeedback.textContent = 'Por favor, ingresa un correo electrónico válido.';
        mensajeFeedback.classList.remove('exito');
        mensajeFeedback.classList.add('error');
        return;
      }

      if (productoInput === 'personalizado' && !especificacionInput) {
        mensajeFeedback.textContent = 'Cuéntanos qué diseño personalizado quieres en el campo de especificación.';
        mensajeFeedback.classList.remove('exito');
        mensajeFeedback.classList.add('error');
        return;
      }

      if (btnSubmit) {
        btnSubmit.disabled = true;
        btnSubmit.textContent = 'Enviando...';
      }

      try {
        const res = await fetch('/api/contacto', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: nombreInput,
            correo: emailInput,
            producto: productoInput,
            especificacion: especificacionInput,
            regalo: regaloSeleccionado,
            mensaje: mensajeInput
          })
        });

        const data = await res.json();

        if (!res.ok) {
          mensajeFeedback.textContent = data.error || 'Por favor, completa todos los campos obligatorios y un correo válido.';
          mensajeFeedback.classList.remove('exito');
          mensajeFeedback.classList.add('error');
          return;
        }

        mensajeFeedback.textContent = data.texto;
        mensajeFeedback.classList.remove('error');
        mensajeFeedback.classList.add('exito');

        sonidoExito.play().catch(e => console.log("Audio reproducción no permitida."));

        formContacto.reset();
        actualizarCampoCondicional();
      } catch (error) {
        mensajeFeedback.textContent = 'Ocurrió un error al enviar el mensaje.';
        mensajeFeedback.classList.remove('exito');
        mensajeFeedback.classList.add('error');
      } finally {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.textContent = textoOriginalBoton;
        }
      }
    });
  }

  // Control de Vídeo 
  const videoTejido = document.querySelector('#videoTejido');
  const btnVideo = document.querySelector('#btnVideo');

  if (videoTejido && btnVideo) {
    btnVideo.addEventListener('click', () => {
      if (videoTejido.paused) {
        videoTejido.play();
        btnVideo.textContent = '⏸ Pausar Vídeo';
      } else {
        videoTejido.pause();
        btnVideo.textContent = '▶ Reproducir Vídeo';
      }
    });
  }

  // Audio de Fondo 
  const audioFondo = document.querySelector('#audioFondo');
  const btnMusica = document.querySelector('#btnMusica');

  if (audioFondo && btnMusica) {
    btnMusica.addEventListener('click', () => {
      if (audioFondo.paused) {
        audioFondo.play();
        btnMusica.textContent = '🔇 Silenciar Música';
      } else {
        audioFondo.pause();
        btnMusica.textContent = '🎵 Activar Música de Fondo';
      }
    });
  }

  // Canvas 
  const canvas = document.querySelector('#selloCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    
    ctx.beginPath();
    ctx.arc(75, 75, 65, 0, Math.PI * 2);
    ctx.fillStyle = '#e07a5f';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(75, 75, 58, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 12px Segoe UI, sans-serif';
    ctx.fillText('100% HECHO A MANO', 75, 70);
    ctx.font = '10px Segoe UI, sans-serif';
    ctx.fillText('🧶 Tejidos Mágicos', 75, 88);
  }

  const tarjetasProductos = document.querySelectorAll('.img-container');
  if (tarjetasProductos.length > 0) {
    tarjetasProductos.forEach((tarjeta) => {
      tarjeta.addEventListener('mouseover', () => {
        tarjeta.classList.add('resaltado');
      });
      tarjeta.addEventListener('mouseout', () => {
        tarjeta.classList.remove('resaltado');
      });
    });
  }
});