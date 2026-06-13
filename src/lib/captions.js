const matrix = {
  bestie: {
    nostalgic: [
      "Remember when this was our whole world?",
      "Some friendships are just forever.",
      "You've seen every version of me.",
      "Years go by, but this never changes.",
      "I never have to explain myself to you.",
    ],
    fun: [
      "No one gets me like you do.",
      "Chaos, but make it iconic.",
      "We were absolutely unhinged and I love it.",
      "Partners in everything.",
      "The duo they weren't ready for.",
    ],
    emotional: [
      "Thank you for always showing up.",
      "I didn't know I needed a friend like you.",
      "You made everything feel lighter.",
      "We carried each other through so much.",
      "This friendship changed me, for real.",
    ],
    celebratory: [
      "Look how far we've come.",
      "We earned every single moment.",
      "From dreams to reality — together.",
      "Here's to us, always.",
      "Nobody deserves this more.",
    ],
  },
  partner: {
    nostalgic: [
      "I'd fall for you all over again.",
      "Every moment with you is a favourite.",
      "Before I knew you, I didn't know this feeling.",
      "You changed what home means to me.",
      "I still can't believe I get to have this.",
    ],
    fun: [
      "My person, my chaos, my everything.",
      "You make ordinary days feel like adventures.",
      "Life is just better with you in it.",
      "We are absolutely ridiculous together and I love it.",
      "Thanks for being my partner in crime.",
    ],
    emotional: [
      "Every day, I choose you.",
      "Home isn't a place. It's you.",
      "You hold me together without even trying.",
      "With you, I feel brave.",
      "You are my favourite chapter.",
    ],
    celebratory: [
      "Here's to us — then, now, always.",
      "We built something real.",
      "This is just the beginning.",
      "You are everything I was hoping for.",
      "To a thousand more moments like this.",
    ],
  },
  family: {
    nostalgic: [
      "These are the moments I'll always come back to.",
      "No matter how far, this is where I'm from.",
      "Growing up with you was everything.",
      "Some things only family understands.",
      "These memories are mine forever.",
    ],
    fun: [
      "Absolutely chaotic. Absolutely love it.",
      "This family is one of a kind.",
      "Nobody does it like we do.",
      "Loud, wild, and full of love.",
      "Family dinners that turn into concerts.",
    ],
    emotional: [
      "Thank you for raising me with love.",
      "I carry you with me everywhere I go.",
      "You shaped who I am.",
      "This is my foundation.",
      "I love you more than I know how to say.",
    ],
    celebratory: [
      "We made it — together.",
      "So proud of what this family has built.",
      "Another milestone, another reason to celebrate.",
      "This one's for us.",
      "The whole family together — nothing better.",
    ],
  },
  self: {
    nostalgic: [
      "Look at how far you've come.",
      "That version of you was doing their best.",
      "Every step brought you here.",
      "Some chapters were hard. You made it through.",
      "You've grown so much — and it shows.",
    ],
    fun: [
      "Unbothered, glowing, thriving.",
      "Main character moment.",
      "Doing it for me.",
      "Life has been good lately.",
      "Era unlocked.",
    ],
    emotional: [
      "You deserved this more than you knew.",
      "Being kind to yourself changes everything.",
      "You are allowed to take up space.",
      "Proud of who I'm becoming.",
      "This is your story — and it's beautiful.",
    ],
    celebratory: [
      "You did that.",
      "Hard work, patience, and finally — this.",
      "Nobody can take this from you.",
      "Celebrate yourself, always.",
      "You made it, and it was worth it.",
    ],
  },
}

export const RELATIONS = ['bestie', 'partner', 'family', 'self']
export const MOODS = ['nostalgic', 'fun', 'emotional', 'celebratory']
export const OCCASIONS = ['birthday', 'anniversary', 'graduation', 'just because', 'trip']

export function getCaptions(relation, mood) {
  return matrix[relation]?.[mood] ?? matrix.bestie.nostalgic
}

export function getRandomCaption(relation, mood) {
  const list = getCaptions(relation, mood)
  return list[Math.floor(Math.random() * list.length)]
}

export function assignCaptionsToPhotos(photos, relation, mood) {
  const list = getCaptions(relation, mood)
  return photos.map((photo, i) => ({
    ...photo,
    caption: photo.caption || list[i % list.length],
  }))
}
