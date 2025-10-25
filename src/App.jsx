import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, ListGroup, Alert, InputGroup } from 'react-bootstrap';
import { db } from './firebase';
import { collection, addDoc, onSnapshot, deleteDoc, doc, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { useParams, useNavigate, BrowserRouter, Routes, Route } from 'react-router-dom';

function CartApp() {
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState('');
  const [newQuantity, setNewQuantity] = useState(1);
  const [newUnit, setNewUnit] = useState('박스');
  const [cartId, setCartId] = useState(null);
  const [shareLink, setShareLink] = useState('');
  const [loading, setLoading] = useState(true);

  // URL에서 cartId 가져오기
  const params = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const initializeCart = async () => {
      let currentCartId = params.cartId;

      // URL에 cartId가 없으면 새로 생성
      if (!currentCartId) {
        const cartRef = collection(db, 'carts');
        const newCart = await addDoc(cartRef, {
          createdAt: new Date(),
          items: []
        });
        currentCartId = newCart.id;
        navigate(`/cart/${currentCartId}`);
      }

      setCartId(currentCartId);

      // 실시간 업데이트 구독
      const cartRef = doc(db, 'carts', currentCartId);
      const unsubscribe = onSnapshot(cartRef, (docSnap) => {
        if (docSnap.exists()) {
          setItems(docSnap.data().items || []);
        }
        setLoading(false);
      });

      // 공유 링크 생성
      setShareLink(`${window.location.origin}/cart/${currentCartId}`);

      return () => unsubscribe();
    };

    initializeCart();
  }, [params.cartId, navigate]);

  const addItem = async () => {
    if (!newItem.trim() || !cartId) return;

    const newItemObj = {
      id: Date.now().toString(),
      name: newItem,
      quantity: newQuantity,
      unit: newUnit,
      checked: false
    };

    const updatedItems = [...items, newItemObj];

    const cartRef = doc(db, 'carts', cartId);
    await updateDoc(cartRef, { items: updatedItems });

    setNewItem('');
    setNewQuantity(1);
    setNewUnit('박스');
  };

  const deleteItem = async (itemId) => {
    const updatedItems = items.filter(item => item.id !== itemId);
    const cartRef = doc(db, 'carts', cartId);
    await updateDoc(cartRef, { items: updatedItems });
  };

  const toggleCheck = async (itemId) => {
    const updatedItems = items.map(item =>
      item.id === itemId ? { ...item, checked: !item.checked } : item
    );
    const cartRef = doc(db, 'carts', cartId);
    await updateDoc(cartRef, { items: updatedItems });
  };

  const updateQuantity = async (itemId, newQty) => {
    if (newQty < 1) return;
    const updatedItems = items.map(item =>
      item.id === itemId ? { ...item, quantity: newQty } : item
    );
    const cartRef = doc(db, 'carts', cartId);
    await updateDoc(cartRef, { items: updatedItems });
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(shareLink);
    alert('링크가 복사되었습니다!');
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <h3>로딩 중...</h3>
      </Container>
    );
  }

  return (
    <Container className="mt-5">
      <Row>
        <Col md={{ span: 8, offset: 2 }}>
          <Card>
            <Card.Header className="bg-primary text-white">
              <h2 className="mb-0">🛒 코스트코 장바구니</h2>
            </Card.Header>
            <Card.Body>
              {/* 공유 링크 */}
              <Alert variant="info">
                <strong>공유 링크:</strong>
                <InputGroup className="mt-2">
                  <Form.Control
                    type="text"
                    value={shareLink}
                    readOnly
                  />
                  <Button variant="outline-secondary" onClick={copyShareLink}>
                    복사
                  </Button>
                </InputGroup>
                <small className="text-muted">
                  이 링크를 공유하면 다른 사람도 장바구니를 보고 수정할 수 있습니다.
                </small>
              </Alert>

              {/* 아이템 추가 폼 */}
              <Form
                onSubmit={(e) => {
                  e.preventDefault();
                  addItem();
                }}
              >
                <Row className="mb-3">
                  <Col xs={5}>
                    <Form.Control
                      type="text"
                      placeholder="살 물건 입력"
                      value={newItem}
                      onChange={(e) => setNewItem(e.target.value)}
                    />
                  </Col>
                  <Col xs={2}>
                    <Form.Control
                      type="number"
                      min="1"
                      value={newQuantity}
                      onChange={(e) => setNewQuantity(parseInt(e.target.value))}
                    />
                  </Col>
                  <Col xs={3}>
                    <Form.Select
                      value={newUnit}
                      onChange={(e) => setNewUnit(e.target.value)}
                    >
                      <option value="박스">박스</option>
                      <option value="개">개</option>
                      <option value="병">병</option>
                    </Form.Select>
                  </Col>
                  <Col xs={2}>
                    <Button variant="primary" type="submit" className="w-100">
                      추가
                    </Button>
                  </Col>
                </Row>
              </Form>

              {/* 아이템 목록 */}
              <ListGroup>
                {items.length === 0 ? (
                  <ListGroup.Item className="text-center text-muted">
                    장바구니가 비어있습니다.
                  </ListGroup.Item>
                ) : (
                  items.map((item) => (
                    <ListGroup.Item
                      key={item.id}
                      className="d-flex align-items-center justify-content-between"
                    >
                      <div className="d-flex align-items-center flex-grow-1">
                        <Form.Check
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => toggleCheck(item.id)}
                          className="me-3"
                        />
                        <span
                          style={{
                            textDecoration: item.checked ? 'line-through' : 'none',
                            color: item.checked ? '#999' : '#000'
                          }}
                          className="flex-grow-1"
                        >
                          {item.name}
                        </span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          -
                        </Button>
                        <span className="mx-2" style={{ minWidth: '60px', textAlign: 'center' }}>
                          {item.quantity} {item.unit || '개'}
                        </span>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          +
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => deleteItem(item.id)}
                          className="ms-2"
                        >
                          삭제
                        </Button>
                      </div>
                    </ListGroup.Item>
                  ))
                )}
              </ListGroup>

              <div className="mt-3 text-muted text-center">
                <small>총 {items.length}개 항목</small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CartApp />} />
        <Route path="/cart/:cartId" element={<CartApp />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
