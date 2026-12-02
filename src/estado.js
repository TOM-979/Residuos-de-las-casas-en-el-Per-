import { createContext, useContext } from 'react'

export const Estado = createContext(null)
export const useEstado = () => useContext(Estado)
