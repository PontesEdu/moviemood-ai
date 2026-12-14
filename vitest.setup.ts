import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Limpa a tela simulada para um teste não interferir no seguinte.
afterEach(cleanup)
