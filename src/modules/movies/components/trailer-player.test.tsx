import { act, fireEvent, render, screen } from '@testing-library/react'
import { Activity } from 'react'
import { expect, test } from 'vitest'
import { TrailerPlayer } from './trailer-player'

const trailer = { youtubeKey: '9bCa74WE080', name: 'Trailer oficial' }

test('não carrega o player do YouTube antes do clique (CA-09)', () => {
  const { container } = render(
    <TrailerPlayer trailer={trailer} movieTitle="Duna" />,
  )

  expect(container.querySelector('iframe')).toBeNull()
  expect(
    screen.getByRole('button', { name: 'Assistir ao trailer de Duna' }),
  ).toBeDefined()
})

test('ao clicar, carrega o vídeo pelo domínio sem cookies do YouTube (D6)', () => {
  render(<TrailerPlayer trailer={trailer} movieTitle="Duna" />)

  fireEvent.click(
    screen.getByRole('button', { name: 'Assistir ao trailer de Duna' }),
  )

  const player = screen.getByTitle('Trailer de Duna')
  expect(player.getAttribute('src')).toBe(
    'https://www.youtube-nocookie.com/embed/9bCa74WE080?autoplay=1',
  )
  expect(document.activeElement).toBe(player)
})

// O Next esconde a página anterior com <Activity> em vez de desmontá-la, e
// display: none não para o som de um vídeo.
test('ao sair da página, o vídeo para e volta para a capa', async () => {
  const { container, rerender } = render(
    <Activity mode="visible">
      <TrailerPlayer trailer={trailer} movieTitle="Duna" />
    </Activity>,
  )
  fireEvent.click(
    screen.getByRole('button', { name: 'Assistir ao trailer de Duna' }),
  )

  await act(async () => {
    rerender(
      <Activity mode="hidden">
        <TrailerPlayer trailer={trailer} movieTitle="Duna" />
      </Activity>,
    )
  })

  expect(container.querySelector('iframe')).toBeNull()
})
