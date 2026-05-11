import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, transition, style, animate } from '@angular/animations';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
}

interface CartItem extends Product {
  quantity: number;
}

@Component({
  selector: 'app-gym-shop',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gym-shop.component.html',
  styleUrls: ['./gym-shop.component.scss'],
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ transform: 'translateX(100%)' }),
        animate('300ms ease-out', style({ transform: 'translateX(0)' }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ transform: 'translateX(100%)' }))
      ])
    ])
  ]
})
export class GymShopComponent implements OnInit {
  products: Product[] = [
    {
      id: 1,
      name: 'Water bottle',
      category: 'Gear',
      price: 350,
      image: 'https://images.unsplash.com/photo-1700506844206-ec2f9e2a65cd?auto=format&fit=crop&w=900&q=80',
      description: 'Durable, BPA-free water bottle to keep you hydrated.'
    },
    {
      id: 2,
      name: 'Cotton towel',
      category: 'Gear',
      price: 250,
      image: 'https://images.pexels.com/photos/12679/pexels-photo-12679.jpeg?auto=compress&cs=tinysrgb&w=900',
      description: 'Soft and absorbent 100% cotton towel for your workouts.'
    },
    {
      id: 3,
      name: 'Supplements Bundle',
      category: 'Supplements',
      price: 2800,
      image: 'https://images.unsplash.com/photo-1709976142774-ce1ef41a8378?auto=format&fit=crop&w=900&q=80',
      description: 'Perfect bundle of Whey Protein and Creatine for muscle growth.'
    },
    {
      id: 4,
      name: 'Gym bag / Duffel bag',
      category: 'Gear',
      price: 1200,
      image: 'https://images.pexels.com/photos/13872590/pexels-photo-13872590.jpeg?auto=compress&cs=tinysrgb&w=900',
      description: 'Spacious and stylish bag to carry all your gym essentials.'
    },
    {
      id: 5,
      name: 'Workout gloves',
      category: 'Gear',
      price: 450,
      image: 'https://images.pexels.com/photos/6293099/pexels-photo-6293099.jpeg?auto=compress&cs=tinysrgb&w=900',
      description: 'Protective gloves with enhanced grip for heavy lifting.'
    },
    {
      id: 6,
      name: 'Jump ropes',
      category: 'Gear',
      price: 300,
      image: 'https://images.pexels.com/photos/8032841/pexels-photo-8032841.jpeg?auto=compress&cs=tinysrgb&w=900',
      description: 'High-speed jump rope for effective cardio training.'
    },
    {
      id: 7,
      name: 'Whey Protein',
      category: 'Supplements',
      price: 2200,
      image: 'https://images.unsplash.com/photo-1775199603078-e1d964929e10?auto=format&fit=crop&w=900&q=80',
      description: 'Premium whey protein isolate for fast muscle recovery.'
    },
    {
      id: 8,
      name: 'Creatine Monohydrate',
      category: 'Supplements',
      price: 950,
      image: 'https://images.unsplash.com/photo-1693996045435-af7c48b9cafb?auto=format&fit=crop&w=900&q=80',
      description: 'Pure creatine monohydrate for strength and performance.'
    },
    {
      id: 9,
      name: 'Pre-workout supplement',
      category: 'Supplements',
      price: 1100,
      image: 'https://images.unsplash.com/photo-1693996046744-d7d7434bc777?auto=format&fit=crop&w=900&q=80',
      description: 'Explosive energy and focus for your intense workouts.'
    },
    {
      id: 10,
      name: 'Protein Bars',
      category: 'Supplements',
      price: 850,
      image: 'https://images.unsplash.com/photo-1727430866275-14e88355a747?auto=format&fit=crop&w=900&q=80',
      description: 'Box of delicious high-protein bars for on-the-go snacking.'
    },
    {
      id: 11,
      name: 'Shaker Bottle',
      category: 'Gear',
      price: 350,
      image: 'https://images.unsplash.com/photo-1775199603078-e1d964929e10?auto=format&fit=crop&w=900&q=80',
      description: 'Leak-proof shaker for smooth protein shakes.'
    }
  ];

  filteredProducts: Product[] = [];
  searchQuery: string = '';
  selectedCategory: string = 'All';
  categories: string[] = ['All', 'Supplements', 'Gear'];

  cart: CartItem[] = [];
  showCart: boolean = false;

  ngOnInit() {
    this.filteredProducts = [...this.products];
  }

  filterProducts() {
    this.filteredProducts = this.products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesCategory = this.selectedCategory === 'All' || p.category === this.selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }

  addToCart(product: Product) {
    const existing = this.cart.find(item => item.id === product.id);
    if (existing) {
      existing.quantity++;
    } else {
      this.cart.push({ ...product, quantity: 1 });
    }
  }

  removeFromCart(productId: number) {
    const index = this.cart.findIndex(item => item.id === productId);
    if (index > -1) {
      if (this.cart[index].quantity > 1) {
        this.cart[index].quantity--;
      } else {
        this.cart.splice(index, 1);
      }
    }
  }

  get cartTotal() {
    return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  get cartCount() {
    return this.cart.reduce((total, item) => total + item.quantity, 0);
  }

  toggleCart() {
    this.showCart = !this.showCart;
  }

  checkout() {
    alert('Checkout functionality coming soon!');
    this.cart = [];
    this.showCart = false;
  }
}
