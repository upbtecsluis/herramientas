import tkinter as tk
from tkinter import messagebox

def calcular():
    try:
        resultado = eval(entrada.get())
        entrada.set(resultado)
    except Exception as e:
        messagebox.showerror("Error", "Expresión inválida")

def agregar(caracter):
    entrada.set(entrada.get() + caracter)

def limpiar():
    entrada.set("")

ventana = tk.Tk()
ventana.title("Calculadora Silpos")
ventana.geometry("400x500")

entrada = tk.StringVar()

tk.Entry(ventana, textvariable=entrada, font=("Arial", 24), justify="right").pack(fill="both", padx=10, pady=10)

btn_frame = tk.Frame(ventana)
btn_frame.pack()

botones = [
    ("7", 1, 0), ("8", 1, 1), ("9", 1, 2), ("/", 1, 3),
    ("4", 2, 0), ("5", 2, 1), ("6", 2, 2), ("*", 2, 3),
    ("1", 3, 0), ("2", 3, 1), ("3", 3, 2), ("-", 3, 3),
    ("0", 4, 0), (".", 4, 1), ("=", 4, 2), ("+", 4, 3),
]

for btn, row, col in botones:
    if btn == "=":
        tk.Button(btn_frame, text=btn, width=5, height=2, font=("Arial", 18), 
                  command=calcular).grid(row=row, column=col, padx=5, pady=5)
    else:
        tk.Button(btn_frame, text=btn, width=5, height=2, font=("Arial", 18),
                  command=lambda b=btn: agregar(b)).grid(row=row, column=col, padx=5, pady=5)

tk.Button(ventana, text="Limpiar", width=30, height=2, font=("Arial", 14), 
          command=limpiar).pack(pady=10)

ventana.mainloop()
print("Calculadora")
print("Gracias por usar la Calculadora Silpos. ¡Hasta luego!")
print("¡Gracias por usar la Calculadora Silpos! ¡Hasta luego!")