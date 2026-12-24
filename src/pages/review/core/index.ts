/** What to say once every card of a session is rated */
export const getFinishedMessage = (remaining: number) =>
  remaining > 0
    ? {
        title: 'Session finished',
        description: `${remaining} more ${remaining === 1 ? 'card is' : 'cards are'} waiting. Go on now, or take a break first.`,
      }
    : {
        title: 'All done for today',
        description: 'Come back tomorrow to keep what you learned.',
      }
