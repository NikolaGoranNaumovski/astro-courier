import Phaser from 'phaser';

interface GameData {
  onScoreUpdate: (score: number) => void;
  onGameOver: () => void;
  onFuelUpdate: (fuel: number) => void;
}

export class GameScene extends Phaser.Scene {
  private ship!: Phaser.GameObjects.Graphics;
  private package!: Phaser.GameObjects.Graphics;
  private station!: Phaser.GameObjects.Graphics;
  private asteroids: Phaser.GameObjects.Graphics[] = [];
  private fuelPickups: Phaser.GameObjects.Graphics[] = [];
  
  private velocity = { x: 0, y: 0 };
  private rotation = 0;
  private rotationSpeed = 0.05;
  private thrust = 0.15;
  private drag = 0.98;
  
  private hasPackage = false;
  private score = 0;
  private fuel = 100;
  private maxFuel = 100;
  private fuelConsumptionRate = 0.15;
  private fuelRestoreAmount = 40;
  
  private stationBlinkTimer = 0;
  private stationVisible = true;
  private fuelPickupBlinkTimer = 0;
  private fuelPickupVisible = true;
  
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private gameData!: GameData;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: GameData) {
    this.gameData = data;
  }

  create() {
    // Reset game state
    this.score = 0;
    this.fuel = 100;
    this.hasPackage = false;
    this.velocity = { x: 0, y: 0 };
    this.rotation = 0;
    this.asteroids = [];
    this.fuelPickups = [];

    // Create ship (triangle)
    this.ship = this.add.graphics();
    this.drawShip();
    this.ship.setPosition(400, 300);

    // Create package (small square)
    this.package = this.add.graphics();
    this.drawPackage();
    this.repositionPackage();

    // Create station (larger square with border)
    this.station = this.add.graphics();
    this.drawStation();
    this.repositionStation();

    // Create asteroids (irregular polygons)
    for (let i = 0; i < 5; i++) {
      const asteroid = this.add.graphics();
      this.drawAsteroid(asteroid);
      asteroid.setPosition(
        Phaser.Math.Between(50, 750),
        Phaser.Math.Between(50, 550)
      );
      asteroid.setData('vx', Phaser.Math.FloatBetween(-0.5, 0.5));
      asteroid.setData('vy', Phaser.Math.FloatBetween(-0.5, 0.5));
      asteroid.setData('rotation', Phaser.Math.FloatBetween(-0.01, 0.01));
      this.asteroids.push(asteroid);
    }

    // Create fuel pickups (small circles)
    for (let i = 0; i < 3; i++) {
      const fuelPickup = this.add.graphics();
      this.drawFuelPickup(fuelPickup);
      fuelPickup.setPosition(
        Phaser.Math.Between(50, 750),
        Phaser.Math.Between(50, 550)
      );
      fuelPickup.setData('vx', Phaser.Math.FloatBetween(-0.5, 0.5));
      fuelPickup.setData('vy', Phaser.Math.FloatBetween(-0.5, 0.5));
      fuelPickup.setData('rotation', Phaser.Math.FloatBetween(-0.01, 0.01));
      this.fuelPickups.push(fuelPickup);
    }

    // Setup input
    this.cursors = this.input.keyboard!.createCursorKeys();
  }

  update() {
    // Handle rotation
    if (this.cursors.left.isDown) {
      this.rotation -= this.rotationSpeed;
    }
    if (this.cursors.right.isDown) {
      this.rotation += this.rotationSpeed;
    }

    // Handle thrust
    if (this.cursors.up.isDown && this.fuel > 0) {
      this.velocity.x += Math.cos(this.rotation) * this.thrust;
      this.velocity.y += Math.sin(this.rotation) * this.thrust;
      this.fuel -= this.fuelConsumptionRate;
      this.fuel = Math.max(0, this.fuel);
      this.gameData.onFuelUpdate(this.fuel);
    }

    // Check if fuel ran out
    if (this.fuel <= 0) {
      this.gameData.onGameOver();
      this.scene.pause();
      return;
    }

    // Apply drag
    this.velocity.x *= this.drag;
    this.velocity.y *= this.drag;

    // Update ship position
    this.ship.x += this.velocity.x;
    this.ship.y += this.velocity.y;

    // Wrap around screen
    if (this.ship.x < 0) this.ship.x = 800;
    if (this.ship.x > 800) this.ship.x = 0;
    if (this.ship.y < 0) this.ship.y = 600;
    if (this.ship.y > 600) this.ship.y = 0;

    // Update ship rotation
    this.ship.clear();
    this.drawShip();

    // Update asteroids
    this.asteroids.forEach(asteroid => {
      asteroid.x += asteroid.getData('vx');
      asteroid.y += asteroid.getData('vy');
      asteroid.rotation += asteroid.getData('rotation');

      // Wrap around
      if (asteroid.x < -20) asteroid.x = 820;
      if (asteroid.x > 820) asteroid.x = -20;
      if (asteroid.y < -20) asteroid.y = 620;
      if (asteroid.y > 620) asteroid.y = -20;

      // Check collision with ship
      const dist = Phaser.Math.Distance.Between(
        this.ship.x,
        this.ship.y,
        asteroid.x,
        asteroid.y
      );
      if (dist < 25) {
        this.gameData.onGameOver();
        this.scene.pause();
      }
    });

    // Update fuel pickups
    this.fuelPickups.forEach(fuelPickup => {
      fuelPickup.x += fuelPickup.getData('vx');
      fuelPickup.y += fuelPickup.getData('vy');
      fuelPickup.rotation += fuelPickup.getData('rotation');

      // Wrap around
      if (fuelPickup.x < -20) fuelPickup.x = 820;
      if (fuelPickup.x > 820) fuelPickup.x = -20;
      if (fuelPickup.y < -20) fuelPickup.y = 620;
      if (fuelPickup.y > 620) fuelPickup.y = -20;

      // Check collision with ship
      const dist = Phaser.Math.Distance.Between(
        this.ship.x,
        this.ship.y,
        fuelPickup.x,
        fuelPickup.y
      );
      if (dist < 15) {
        this.fuel += this.fuelRestoreAmount;
        this.fuel = Math.min(this.maxFuel, this.fuel);
        this.gameData.onFuelUpdate(this.fuel);
        fuelPickup.setVisible(false);
        fuelPickup.setPosition(
          Phaser.Math.Between(50, 750),
          Phaser.Math.Between(50, 550)
        );
        fuelPickup.setData('vx', Phaser.Math.FloatBetween(-0.5, 0.5));
        fuelPickup.setData('vy', Phaser.Math.FloatBetween(-0.5, 0.5));
        fuelPickup.setData('rotation', Phaser.Math.FloatBetween(-0.01, 0.01));
        fuelPickup.setVisible(true);
      }
    });

    // Check package pickup
    if (!this.hasPackage) {
      const distToPackage = Phaser.Math.Distance.Between(
        this.ship.x,
        this.ship.y,
        this.package.x,
        this.package.y
      );
      if (distToPackage < 20) {
        this.hasPackage = true;
        this.package.setVisible(false);
      }
    }

    // Check station delivery
    if (this.hasPackage) {
      const distToStation = Phaser.Math.Distance.Between(
        this.ship.x,
        this.ship.y,
        this.station.x,
        this.station.y
      );
      if (distToStation < 30) {
        this.score++;
        this.gameData.onScoreUpdate(this.score);
        this.hasPackage = false;
        this.repositionPackage();
        this.repositionStation();
        this.package.setVisible(true);
        
        // Add more asteroids over time (max 8)
        if (this.asteroids.length < 8) {
          const asteroid = this.add.graphics();
          this.drawAsteroid(asteroid);
          asteroid.setPosition(
            Phaser.Math.Between(50, 750),
            Phaser.Math.Between(50, 550)
          );
          asteroid.setData('vx', Phaser.Math.FloatBetween(-0.8, 0.8));
          asteroid.setData('vy', Phaser.Math.FloatBetween(-0.8, 0.8));
          asteroid.setData('rotation', Phaser.Math.FloatBetween(-0.02, 0.02));
          this.asteroids.push(asteroid);
        }
      }
    }

    // Blink station
    this.stationBlinkTimer += 1;
    if (this.stationBlinkTimer >= 30) {
      this.stationVisible = !this.stationVisible;
      this.station.setVisible(this.stationVisible);
      this.stationBlinkTimer = 0;
    }

    // Blink fuel pickups
    this.fuelPickupBlinkTimer += 1;
    if (this.fuelPickupBlinkTimer >= 30) {
      this.fuelPickupVisible = !this.fuelPickupVisible;
      this.fuelPickups.forEach(fuelPickup => {
        fuelPickup.setVisible(this.fuelPickupVisible);
      });
      this.fuelPickupBlinkTimer = 0;
    }
  }

  private drawShip() {
    this.ship.lineStyle(2, 0xffffff);
    this.ship.beginPath();
    const size = 15;
    this.ship.moveTo(
      Math.cos(this.rotation) * size,
      Math.sin(this.rotation) * size
    );
    this.ship.lineTo(
      Math.cos(this.rotation + 2.5) * size * 0.6,
      Math.sin(this.rotation + 2.5) * size * 0.6
    );
    this.ship.lineTo(
      Math.cos(this.rotation + Math.PI) * size * 0.4,
      Math.sin(this.rotation + Math.PI) * size * 0.4
    );
    this.ship.lineTo(
      Math.cos(this.rotation - 2.5) * size * 0.6,
      Math.sin(this.rotation - 2.5) * size * 0.6
    );
    this.ship.closePath();
    this.ship.strokePath();
  }

  private drawPackage() {
    this.package.lineStyle(2, 0xffffff);
    this.package.strokeRect(-5, -5, 10, 10);
  }

  private drawStation() {
    this.station.lineStyle(3, 0xffffff);
    this.station.strokeRect(-15, -15, 30, 30);
    this.station.lineStyle(1, 0xffffff);
    this.station.strokeRect(-10, -10, 20, 20);
  }

  private drawAsteroid(asteroid: Phaser.GameObjects.Graphics) {
    asteroid.lineStyle(2, 0xffffff);
    asteroid.beginPath();
    const points = 8;
    const size = Phaser.Math.Between(15, 25);
    for (let i = 0; i < points; i++) {
      const angle = (i / points) * Math.PI * 2;
      const radius = size + Phaser.Math.Between(-5, 5);
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) {
        asteroid.moveTo(x, y);
      } else {
        asteroid.lineTo(x, y);
      }
    }
    asteroid.closePath();
    asteroid.strokePath();
  }

  private drawFuelPickup(fuelPickup: Phaser.GameObjects.Graphics) {
    fuelPickup.lineStyle(2, 0xffffff);
    fuelPickup.beginPath();
    const size = 10;
    fuelPickup.arc(0, 0, size, 0, Math.PI * 2);
    fuelPickup.closePath();
    fuelPickup.strokePath();
  }

  private repositionPackage() {
    // Find a safe position away from asteroids
    let x, y;
    let safe = false;
    while (!safe) {
      x = Phaser.Math.Between(100, 700);
      y = Phaser.Math.Between(100, 500);
      safe = true;
      for (const asteroid of this.asteroids) {
        if (Phaser.Math.Distance.Between(x, y, asteroid.x, asteroid.y) < 50) {
          safe = false;
          break;
        }
      }
    }
    this.package.setPosition(x!, y!);
  }

  private repositionStation() {
    // Find a safe position away from asteroids and package
    let x, y;
    let safe = false;
    while (!safe) {
      x = Phaser.Math.Between(100, 700);
      y = Phaser.Math.Between(100, 500);
      safe = true;
      for (const asteroid of this.asteroids) {
        if (Phaser.Math.Distance.Between(x, y, asteroid.x, asteroid.y) < 50) {
          safe = false;
          break;
        }
      }
      if (safe && Phaser.Math.Distance.Between(x, y, this.package.x, this.package.y) < 100) {
        safe = false;
      }
    }
    this.station.setPosition(x!, y!);
  }
}