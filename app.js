let usuariosAPI = [];
const selectUsuario = document.getElementById("selectUsuario");
const datos = document.getElementById("datos");
const postsDiv = document.getElementById("posts");

document.getElementById("btnCargar").addEventListener("click", () => {
    fetch("https://jsonplaceholder.typicode.com/users")
        .then(res => res.json())
        .then(json => {
            usuariosAPI = json;
            selectUsuario.innerHTML = '<option value="">-- Elige un usuario --</option>' + 
                json.map(u => `<option value="${u.id}">${u.name}</option>`).join('');
        })
        .catch(err => console.log("Error al cargar usuarios:", err));
});

selectUsuario.addEventListener("change", (e) => {
    // Buscar el usuario seleccionado
    const u = usuariosAPI.find(usr => usr.id == e.target.value);
    
    if (u) {
        // Mostrar datos del usuario
        datos.innerHTML = `
            <div class="card shadow-sm">
                <div class="card-body">
                    <h5 class="card-title">${u.name}</h5>
                    <p class="card-text"><strong>Email:</strong> ${u.email}</p>
                    <p class="card-text"><strong>Teléfono:</strong> ${u.phone}</p>
                    <p class="card-text"><strong>Website:</strong> ${u.website}</p>
                    <p class="card-text"><strong>Empresa:</strong> ${u.company.name}</p>
                </div>
            </div>`;
        
        // Cargar los posts
        fetch(`https://jsonplaceholder.typicode.com/posts?userId=${u.id}`)
            .then(res => res.json())
            .then(postsData => {
                postsDiv.innerHTML = postsData.map(post => `
                    <div class="card mb-3" id="post-${post.id}">
                        <div class="card-body">
                            <h6 class="card-title">${post.title}</h6>
                            <p class="card-text">${post.body}</p>
                            
                            <button class="btn btn-sm btn-outline-secondary" onclick="toggleComentarios(${post.id})">
                                Cargar / Ocultar Comentarios
                            </button>
                            
                            <div id="seccion-comentarios-${post.id}" style="display: none; margin-top: 15px;">
                                
                                <div id="lista-comentarios-${post.id}" class="mb-3">
                                    </div>

                                <div class="card card-body bg-light">
                                    <h6>Agregar un comentario</h6>
                                    <input type="text" id="nombre-${post.id}" class="form-control mb-2 form-control-sm" placeholder="Tu nombre">
                                    <input type="email" id="email-${post.id}" class="form-control mb-2 form-control-sm" placeholder="Tu email">
                                    <textarea id="body-${post.id}" class="form-control mb-2 form-control-sm" placeholder="Escribe tu comentario..."></textarea>
                                    <button class="btn btn-sm btn-success" onclick="agregarComentario(${post.id})">Enviar Comentario</button>
                                </div>

                            </div>
                        </div>
                    </div>
                `).join('');
            });
    } else {
        // Limpiar si elige la opción por defecto
        datos.innerHTML = "";
        postsDiv.innerHTML = "";
    }
});

// Función para mostrar/ocultar comentarios y hacer fetch solo la primera vez
window.toggleComentarios = function(postId) {
    const seccion = document.getElementById(`seccion-comentarios-${postId}`);
    const lista = document.getElementById(`lista-comentarios-${postId}`);

    if (seccion.style.display === "none") {
        seccion.style.display = "block";

        // Lógica de validación rápida: si está vacío, hacemos la petición
        if (lista.innerHTML.trim() === "") {
            lista.innerHTML = "<p class='text-muted small'>Cargando comentarios...</p>";
            
            fetch(`https://jsonplaceholder.typicode.com/comments?postId=${postId}`)
                .then(res => res.json())
                .then(comentarios => {
                    // Concatenando HTML a la antigua
                    let htmlComentarios = "";
                    comentarios.forEach(c => {
                        htmlComentarios += `
                            <div class="border-bottom mb-2 pb-1">
                                <strong>${c.name}</strong> <small class="text-muted">(${c.email})</small><br>
                                <span style="font-size: 0.9em;">${c.body}</span>
                            </div>
                        `;
                    });
                    lista.innerHTML = htmlComentarios;
                })
                .catch(err => {
                    lista.innerHTML = "<p class='text-danger small'>Error al cargar.</p>";
                });
        }
    } else {
        seccion.style.display = "none";
    }
}

// Función para hacer el POST y agregar visualmente el comentario
window.agregarComentario = function(postId) {
    const nombreInput = document.getElementById(`nombre-${postId}`);
    const emailInput = document.getElementById(`email-${postId}`);
    const bodyInput = document.getElementById(`body-${postId}`);

    // Validación básica con alert (muy de estudiante)
    if (nombreInput.value === "" || emailInput.value === "" || bodyInput.value === "") {
        alert("Por favor, llena todos los campos para comentar.");
        return;
    }

    // Armamos el objeto para el POST
    const nuevoComentario = {
        postId: postId,
        name: nombreInput.value,
        email: emailInput.value,
        body: bodyInput.value
    };

    // Llamada POST a la API
    fetch('https://jsonplaceholder.typicode.com/comments', {
        method: 'POST',
        body: JSON.stringify(nuevoComentario),
        headers: {
            'Content-type': 'application/json; charset=UTF-8',
        },
    })
    .then(res => res.json())
    .then(data => {
        console.log("Comentario agregado en la API:", data);
        
        const lista = document.getElementById(`lista-comentarios-${postId}`);
        
        // Agregamos el comentario al final de la lista con un color distinto para que se note
        lista.innerHTML += `
            <div class="border-bottom mb-2 pb-1" style="background-color: #e8f5e9; padding: 5px; border-radius: 5px;">
                <strong>${data.name}</strong> <small class="text-muted">(${data.email})</small> <span class="badge bg-success">Nuevo</span><br>
                <span style="font-size: 0.9em;">${data.body}</span>
            </div>
        `;

        // Limpiamos el formulario
        nombreInput.value = "";
        emailInput.value = "";
        bodyInput.value = "";
        
        alert("¡Comentario agregado exitosamente!");
    })
    .catch(err => {
        console.error("Hubo un error", err);
        alert("Rayos, hubo un error al enviar el comentario.");
    });
}