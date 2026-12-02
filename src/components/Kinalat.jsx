import { width } from '@fortawesome/free-solid-svg-icons/fa0';
import { useState, useEffect } from 'react';
import { Card, Container, Row, Col } from 'react-bootstrap';

function Kinalat() {

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/products');
                
                if (!response.ok) {
                    throw new Error('Hiba történt az adatok lekérésekor!');
                }

                const data = await response.json();
                setProducts(data); 
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []); 

    if (loading) return <p>Kínálat betöltése...</p>;
    if (error) return <p>Hiba: {error}</p>;

    return (
        <Container className="my-4">
            <Row xs={1} sm={2} md={3} lg={4} className="g-4">
                {products.map((product) => (
                    <Col key={product.id}>
                        <Card className="h-100">
                            <Card.Img
                                variant="top" 
                                src={`src/img/${product.image_url}`}
                                alt={product.name}
                                style={{height: '200px', objectFit: 'contain'}}
                            />
                            <Card.Body className="d-flex flex-column">
                                <Card.Title>{product.name}</Card.Title>
                                <Card.Text>{product.price} Ft</Card.Text>
                                <p className="mt-auto mb-0">
                                    {product.stock > 0 ? `Készleten: ${product.stock} db` : 'Elfogyott'}
                                </p>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        </Container>
    );
}

export default Kinalat;