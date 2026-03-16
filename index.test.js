//AAA

const enviarEmail = jest.fn()

test("Deberia llamar a la funcion de enviar email",()=>{
    MIDIInputMap.registrarUsuario('test@gmail.com',enviarEmail)

    expect(enviarEmail).toHaveBeenCalled() 

})

test('deberia traer datos del servidor',async()=>{
    const data = await fetchDatos()
    expect(data.id).toBe(2323) 
})

