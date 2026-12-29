export type Kind = 'petal' | 'leaf' | 'firefly' | 'star' | 'spark' | 'snow' | 'signal' | 'autumn' | 'feather'
type Particle = {
  kind: Kind; x: number; y: number; size: number; angle: number
  /** Its own rhythm, so they don't move all together. */
  phase: number
  /** Push from the pointer, which fades by itself. */
  vx: number; vy: number
  /** Frames left for the ones that come out with a tap or a celebration; the rest never end. */
  life: number
}

/** Leaves of the forest, and dry ones of the sunset. */
const LEAVES = { leaf: ['#d9903b', '#6fa35c'], autumn: ['#c8502b', '#e2a03f'] }
const WIND_REACH = 110
/** From here on it is a computer: more of them and a bit larger, since the cards cover most of the landscape. */
const WIDE = 900

/** What floats over a landscape: petals, leaves, stars, snow... (`kinds`, one after the other). It draws on a canvas and answers to the pointer. */
export class ParticleField {
  private particles: Particle[] = []
  private comet: { x: number; y: number; life: number } | null = null
  private width = 0
  private height = 0
  private time = 0

  constructor(private canvas: HTMLCanvasElement, private kinds: Kind[], private density: number, private onDark: boolean) {}

  /** Follows the size of its box; false while it isn't on screen. */
  private fit() {
    const { clientWidth: width, clientHeight: height } = this.canvas
    if (!width || !height) return false
    if (width !== this.width || height !== this.height) {
      // The phone's address bar only changes the height: they stay where they are.
      const resized = width !== this.width
      this.canvas.width = this.width = width
      this.canvas.height = this.height = height
      if (resized) this.fill()
    }
    return true
  }

  private fill() {
    const count = Math.min(170, Math.round((this.width * this.height * this.density * (this.width >= WIDE ? 2.2 : 1)) / 100000))
    this.particles = Array.from({ length: count }, (_, index) => this.create(index, Math.random() * this.width, Math.random() * this.height))
  }

  private create(index: number, x: number, y: number): Particle {
    const { kinds } = this
    return { kind: kinds[index % kinds.length], x, y, size: (0.7 + Math.random() * 0.8) * (this.width >= WIDE ? 1.3 : 1), angle: Math.random() * 6.28, phase: Math.random() * 6.28, vx: 0, vy: 0, life: Infinity }
  }

  /** A handful that jumps out from a point. */
  burst(x: number, y: number, count: number) {
    for (let index = 0; index < count; index++) {
      const angle = Math.random() * 6.28, speed = 1 + Math.random() * 3.5
      const particle = this.create(index, x, y)
      this.particles.push({ ...particle, kind: particle.kind === 'star' ? 'spark' : particle.kind, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1, life: 150 })
    }
  }

  /** Three bursts across the top, for something achieved. */
  party(count: number) {
    for (const place of [0.2, 0.5, 0.8]) this.burst(this.width * place, this.height * 0.3, count)
  }

  /** The pointer passing by pushes the ones near it. */
  wind(x: number, y: number, dx: number, dy: number) {
    for (const particle of this.particles) {
      const distance = Math.hypot(particle.x - x, particle.y - y)
      if (distance >= WIND_REACH) continue
      const force = (1 - distance / WIND_REACH) * 0.35
      particle.vx += dx * force * 0.3 + ((particle.x - x) / (distance + 1)) * force
      particle.vy += dy * force * 0.3 + ((particle.y - y) / (distance + 1)) * force
    }
  }

  /** One frame; without `moving` it only draws them where they are. */
  frame(moving: boolean) {
    const context = this.canvas.getContext('2d')
    if (!context || !this.fit()) return
    context.clearRect(0, 0, this.width, this.height)
    if (moving) {
      this.time++
      for (const particle of this.particles) this.move(particle)
      this.particles = this.particles.filter((particle) => particle.life > 0)
    }
    for (const particle of this.particles) this.draw(context, particle)
    if (this.kinds.includes('star')) this.shootingStar(context, moving)
  }

  private move(particle: Particle) {
    const { time } = this
    const breeze = Math.sin(time / 190) * 0.5
    particle.life--
    particle.vx *= 0.94
    particle.vy *= 0.94
    particle.x += particle.vx
    particle.y += particle.vy
    if (particle.kind === 'petal' || particle.kind === 'leaf' || particle.kind === 'autumn') {
      particle.y += 0.55 * particle.size
      particle.x += -0.35 + breeze + Math.sin(time / 38 + particle.phase) * 0.55
      particle.angle += 0.02 * particle.size
    } else if (particle.kind === 'snow') {
      particle.y += 0.7 * particle.size
      particle.x += breeze * 0.7 + Math.sin(time / 55 + particle.phase) * 0.3
    } else if (particle.kind === 'feather') {
      // It swings from side to side while it comes down.
      particle.y += 0.4 * particle.size
      particle.x += Math.cos(time / 45 + particle.phase) * 1.1
      particle.angle = Math.sin(time / 45 + particle.phase) * 0.7 + 1.2
    } else if (particle.kind === 'firefly' || particle.kind === 'signal') {
      particle.x += Math.cos(time / 60 + particle.phase) * 0.45
      particle.y += Math.sin(time / 47 + particle.phase * 2) * 0.4
    } else if (particle.kind === 'spark') {
      particle.y -= 0.25 * particle.size
      particle.x += Math.sin(time / 50 + particle.phase) * 0.3
    }
    // Out through one side, back through the other.
    if (particle.y > this.height + 12) particle.y = -10
    if (particle.y < -14) particle.y = this.height + 8
    if (particle.x < -14) particle.x = this.width + 10
    if (particle.x > this.width + 14) particle.x = -10
  }

  private draw(context: CanvasRenderingContext2D, { kind, x, y, size, angle, phase, life }: Particle) {
    const fade = Math.min(1, life / 40)
    const turn = (speed: number) => Math.abs(Math.sin(this.time / speed + phase))
    context.save()
    context.translate(x, y)
    if (kind === 'petal') {
      context.rotate(angle)
      context.scale(size, size * (0.55 + 0.45 * turn(45)))
      context.globalAlpha = 0.95 * fade
      context.fillStyle = phase > 3 ? '#f58fb6' : '#ffc2d8'
      context.beginPath()
      context.moveTo(0, 7)
      context.bezierCurveTo(-8, 2, -6, -7, -1.5, -7)
      context.lineTo(0, -4.5)
      context.lineTo(1.5, -7)
      context.bezierCurveTo(6, -7, 8, 2, 0, 7)
      context.fill()
    } else if (kind === 'leaf' || kind === 'autumn') {
      context.rotate(angle)
      context.scale(size, size * (0.5 + 0.5 * turn(50)))
      context.globalAlpha = 0.9 * fade
      context.fillStyle = LEAVES[kind][phase > 3 ? 0 : 1]
      context.beginPath()
      context.moveTo(0, 9)
      context.quadraticCurveTo(-7, 0, 0, -9)
      context.quadraticCurveTo(7, 0, 0, 9)
      context.fill()
    } else if (kind === 'snow') {
      context.globalAlpha = 0.9 * fade
      context.fillStyle = this.onDark ? '#ffffff' : '#a9cdb8'
      context.beginPath()
      context.arc(0, 0, 2.6 * size, 0, 7)
      context.fill()
    } else if (kind === 'signal') {
      context.globalAlpha = (0.25 + 0.75 * turn(40)) * fade
      context.fillStyle = this.onDark ? '#7dffa8' : '#2f9b5f'
      context.fillRect(-2 * size, -2 * size, 4 * size, 4 * size)
    } else if (kind === 'feather') {
      context.rotate(angle)
      context.scale(size, size)
      context.globalAlpha = 0.9 * fade
      context.fillStyle = this.onDark ? '#f3e6d0' : '#a98a6e'
      context.beginPath()
      context.moveTo(0, 12)
      context.quadraticCurveTo(-6, 0, 1, -12)
      context.quadraticCurveTo(6, -2, 0, 12)
      context.fill()
      context.strokeStyle = '#7a5a44'
      context.lineWidth = 0.8
      context.beginPath()
      context.moveTo(0, 15)
      context.lineTo(0.5, -8)
      context.stroke()
    } else if (kind === 'firefly') {
      const glow = (0.35 + 0.65 * turn(55)) * fade
      for (const [radius, alpha, color] of [[7, glow * 0.35, '#ffe27a'], [2.2, glow, this.onDark ? '#fff3b0' : '#e9b83a']] as const) {
        context.globalAlpha = alpha
        context.fillStyle = color
        context.beginPath()
        context.arc(0, 0, radius * size, 0, 7)
        context.fill()
      }
    } else {
      const radius = (kind === 'spark' ? 6 : 3.5) * size
      context.globalAlpha = (0.3 + 0.7 * turn(60)) * fade
      context.fillStyle = kind === 'spark' ? '#ffb8e0' : this.onDark ? '#ffffff' : '#d9a93a'
      context.beginPath()
      for (let point = 0; point < 8; point++) {
        const reach = point % 2 ? radius * 0.28 : radius
        context.lineTo(Math.cos((point * Math.PI) / 4) * reach, Math.sin((point * Math.PI) / 4) * reach)
      }
      context.fill()
    }
    context.restore()
  }

  private shootingStar(context: CanvasRenderingContext2D, moving: boolean) {
    if (moving && !this.comet && Math.random() < 0.006) this.comet = { x: this.width * (0.3 + Math.random() * 0.7), y: -10, life: 60 }
    if (!this.comet) return
    if (moving) { this.comet.x -= 6; this.comet.y += 3; this.comet.life-- }
    context.globalAlpha = Math.max(0, Math.min(1, this.comet.life / 25))
    context.strokeStyle = this.onDark ? '#ffffff' : '#e58abf'
    context.lineWidth = 2
    context.lineCap = 'round'
    context.beginPath()
    context.moveTo(this.comet.x, this.comet.y)
    context.lineTo(this.comet.x + 46, this.comet.y - 23)
    context.stroke()
    context.globalAlpha = 1
    if (this.comet.life <= 0) this.comet = null
  }
}
