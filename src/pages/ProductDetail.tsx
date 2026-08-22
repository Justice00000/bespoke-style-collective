import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MessageCircle, ShoppingCart, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Layout from "@/components/layout/Layout";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/contexts/CartContext";

interface ProductSize {
  size: string;
  in_stock: boolean;
}

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  currency: string;
  image_url: string | null;
  in_stock: boolean;
  product_sizes: ProductSize[];
  product_images: { id: string; image_url: string }[];
}

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const { toast } = useToast();
  const { addItem, items } = useCart();

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    const { data, error } = await supabase
      .from("products")
      .select(`
        *,
        product_sizes (size, in_stock),
        product_images (id, image_url)
      `)
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("Error fetching product:", error);
    } else if (data) {
      setProduct(data);
    }
    setIsLoading(false);
  };

  const formatPrice = (price: number, currency: string) => {
    const symbol = currency === "RWF" ? "RWF " : "₦";
    return `${symbol}${price.toLocaleString()}`;
  };

  const handlePlaceOrder = () => {
    if (!product) return;

    if (product.product_sizes.length > 0 && !selectedSize) {
      toast({
        title: "Please select a size",
        description: "Choose a size before placing your order.",
        variant: "destructive",
      });
      return;
    }

    const message = `Hello! I would like to order:\n\nProduct: ${product.name}\nCategory: ${product.category}\nPrice: ${formatPrice(product.price, product.currency)}${selectedSize ? `\nSize: ${selectedSize}` : ""}\n\nPlease confirm availability and provide payment details.`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/250792417246?text=${encodedMessage}`;
    
    window.open(whatsappUrl, "_blank");
  };

  const handleAddToCart = () => {
    if (!product) return;

    if (product.product_sizes.length > 0 && !selectedSize) {
      toast({
        title: "Please select a size",
        description: "Choose a size before adding to cart.",
        variant: "destructive",
      });
      return;
    }

    addItem({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      currency: product.currency,
      image_url: product.image_url,
      size: selectedSize || undefined,
    });

    toast({
      title: "Added to cart",
      description: `${product.name}${selectedSize ? ` (${selectedSize})` : ""} has been added to your cart.`,
    });
  };

  const isInCart = () => {
    if (!product) return false;
    return items.some((item) => item.id === product.id && item.size === (selectedSize || undefined));
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-muted-foreground">Loading product...</p>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
          <p className="text-muted-foreground">Product not found.</p>
          <Link to="/shop">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Shop
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const inStockSizes = product.product_sizes.filter((s) => s.in_stock);
  const outOfStockSizes = product.product_sizes.filter((s) => !s.in_stock);

  return (
    <Layout>
      {/* Breadcrumb */}
      <section className="py-4 bg-cream border-b border-border">
        <div className="container">
          <Link
            to="/shop"
            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Shop
          </Link>
        </div>
      </section>

      {/* Product Details */}
      <section className="py-8 md:py-12 lg:py-20 bg-background">
        <div className="container px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-12">
            {/* Product Images */}
            <div className="space-y-4">
              {/* Main Image */}
              <div className="aspect-[3/4] bg-muted overflow-hidden relative">
                {(() => {
                  const allImages = [
                    product.image_url,
                    ...(product.product_images?.map(img => img.image_url) || [])
                  ].filter(Boolean);
                  
                  const currentImage = allImages[selectedImageIndex] || product.image_url;
                  
                  return currentImage ? (
                    <img
                      src={currentImage}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      No image available
                    </div>
                  );
                })()}
                {!product.in_stock && (
                  <div className="absolute inset-0 bg-charcoal/60 flex items-center justify-center">
                    <Badge variant="destructive" className="text-lg px-6 py-2">
                      Out of Stock
                    </Badge>
                  </div>
                )}
              </div>
              
              {/* Image Thumbnails */}
              {(() => {
                const allImages = [
                  product.image_url,
                  ...(product.product_images?.map(img => img.image_url) || [])
                ].filter(Boolean);
                
                return allImages.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {allImages.map((imgUrl, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImageIndex(index)}
                        className={`flex-shrink-0 w-20 h-20 overflow-hidden border-2 transition-colors ${
                          selectedImageIndex === index
                            ? "border-gold"
                            : "border-transparent hover:border-muted-foreground"
                        }`}
                      >
                        <img
                          src={imgUrl!}
                          alt={`${product.name} ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* Product Info */}
            <div className="flex flex-col">
              <span className="text-xs md:text-sm text-muted-foreground uppercase tracking-wider">
                {product.category}
              </span>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-heading font-semibold mt-2">
                {product.name}
              </h1>
              <p className="text-xl md:text-2xl text-gold font-medium mt-3 md:mt-4">
                {formatPrice(product.price, product.currency)}
              </p>

              {/* Size Selection */}
              {product.product_sizes.length > 0 && (
                <div className="mt-6 md:mt-8">
                  <h3 className="text-sm font-medium mb-3">Select Size *</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.product_sizes.map((sizeOption) => (
                      <button
                        key={sizeOption.size}
                        onClick={() =>
                          sizeOption.in_stock && setSelectedSize(sizeOption.size)
                        }
                        disabled={!sizeOption.in_stock}
                        className={`
                          px-3 md:px-4 py-2 border text-sm font-medium transition-all min-w-[3rem]
                          ${
                            selectedSize === sizeOption.size
                              ? "border-gold bg-gold text-charcoal"
                              : sizeOption.in_stock
                              ? "border-border hover:border-gold"
                              : "border-border/50 text-muted-foreground line-through cursor-not-allowed opacity-50"
                          }
                        `}
                      >
                        {sizeOption.size}
                      </button>
                    ))}
                  </div>
                  {outOfStockSizes.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Sizes with strikethrough are currently out of stock
                    </p>
                  )}
                </div>
              )}

              {/* Stock Status */}
              <div className="mt-4 md:mt-6">
                {product.in_stock ? (
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    In Stock
                  </Badge>
                ) : (
                  <Badge variant="destructive">Out of Stock</Badge>
                )}
              </div>

              {/* Order Buttons */}
              <div className="mt-6 md:mt-8 space-y-3">
                <Button
                  variant={isInCart() ? "secondary" : "hero"}
                  size="xl"
                  className="w-full group"
                  onClick={handleAddToCart}
                  disabled={!product.in_stock}
                >
                  {isInCart() ? (
                    <>
                      <Check className="mr-2 h-5 w-5" />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="mr-2 h-5 w-5" />
                      Add to Cart
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full group"
                  onClick={handlePlaceOrder}
                  disabled={!product.in_stock}
                >
                  <MessageCircle className="mr-2 h-5 w-5" />
                  Order via WhatsApp
                </Button>
                <p className="text-xs text-muted-foreground text-center mt-3">
                  Add to cart for multiple items, or order directly via WhatsApp
                </p>
              </div>

              {/* Additional Info */}
              <div className="mt-8 md:mt-12 pt-6 md:pt-8 border-t border-border">
                <h3 className="font-medium mb-3 md:mb-4">How to Order</h3>
                <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                  <li>Select your preferred size above</li>
                  <li>Add to cart or order directly via WhatsApp</li>
                  <li>Complete checkout with MoMo payment</li>
                  <li>Fill in delivery details</li>
                  <li>We'll confirm and ship your order</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ProductDetail;
