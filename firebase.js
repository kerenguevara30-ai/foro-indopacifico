
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    getDatabase,
    ref,
    set,
    onValue
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

// CONFIGURACIÓN DE FIREBASE

const firebaseConfig = {
    apiKey: "AIzaSyCHw_WIQMwn5dQD4nY07bIkPfLDPgZjlxY",
    authDomain: "foro-indopacifico.firebaseapp.com",
    databaseURL: "https://foro-indopacifico-default-rtdb.firebaseio.com",
    projectId: "foro-indopacifico",
    storageBucket: "foro-indopacifico.firebasestorage.app",
    messagingSenderId: "657520030004",
    appId: "1:657520030004:web:be9fdbc0c33ecfc2dd3561"
};

// INICIALIZACIÓN

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const foroRef = ref(db, "foro");

const UID_ADMIN = "rdBZNX2e15U4m9d6kFXkTzgQihq2";

// INICIAR SESIÓN

export async function iniciarSesion(correo, clave) {

    const resultado = await signInWithEmailAndPassword(
        auth,
        correo,
        clave
    );

    if (resultado.user.uid !== UID_ADMIN) {
        await signOut(auth);
        throw new Error("Usuario no autorizado");
    }

    return resultado.user;
}

// CERRAR SESIÓN

export function cerrarSesion() {
    return signOut(auth);
}

// VERIFICAR AUTENTICACIÓN

export function observarSesion(callback) {

    return onAuthStateChanged(auth, usuario => {

        callback(
            usuario && usuario.uid === UID_ADMIN
                ? usuario
                : null
        );

    });
}

// ENVIAR ESTADO DEL FORO

export async function enviarEstado(estado) {

    if (auth.currentUser?.uid !== UID_ADMIN) {
        throw new Error("Acceso no autorizado");
    }

    await set(foroRef, estado);
}

// RECIBIR ESTADO DEL FORO

export function recibirEstado(callback, errorCallback) {

    return onValue(
        foroRef,
        snapshot => {

            if (snapshot.exists()) {
                callback(snapshot.val());
            }

        },
        errorCallback
    );
}

// ESTADO DE CONEXIÓN

export function observarConexion(callback) {

    return onValue(
        ref(db, ".info/connected"),
        snapshot => {
            callback(snapshot.val() === true);
        }
    );
}
