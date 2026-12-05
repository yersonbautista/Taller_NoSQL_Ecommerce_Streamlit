import streamlit as st
import joblib
import pandas as pd

st.set_page_config(page_title="Predicción de Estado de Órdenes", page_icon="🛒")
st.title("🛒 Predictor Inteligente de Estado de Órdenes")

artifact = joblib.load("modelo_taller.joblib")
model = artifact["model"]
preproc = artifact["preproc"]

total_orden = st.number_input("Total de la orden ($)", min_value=0.0, value=500.0)
tiempo_entrega = st.number_input("Tiempo de entrega (días)", min_value=0, value=5)
canal = st.selectbox("Canal de venta", ["Web", "Mobile", "Store"])
metodo = st.selectbox("Método de pago", ["Tarjeta", "Transferencia", "Efectivo", "PSE"])

if st.button("Predecir Estado"):
    X_new = pd.DataFrame([{
        "total_orden": total_orden,
        "tiempo_entrega_dias": tiempo_entrega,
        "canal_venta": canal,
        "metodo_pago": metodo
    }])
    X_proc = preproc.transform(X_new)
    pred = model.predict(X_proc)[0]
    probs = model.predict_proba(X_proc)[0]
    st.success(f"Estado predicho: **{pred}**")
    st.subheader("Probabilidades por clase")
    st.bar_chart(pd.DataFrame({"Probabilidad": probs}, index=model.classes_))
