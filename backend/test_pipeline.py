import io
import unittest
from unittest.mock import patch

import torch
from PIL import Image
from fastapi.testclient import TestClient

from .inference import engine
from .main import app
from .model import UNet
from .preprocessing import preprocess_ct_image


class PipelineTests(unittest.TestCase):
    def test_preprocessing_and_model_shape(self):
        encoded = io.BytesIO()
        Image.new('L', (48, 32), color=255).save(encoded, format='PNG')
        original, _, tensor = preprocess_ct_image(encoded.getvalue(), torch.device('cpu'))
        self.assertEqual(original.size, (48, 32))
        self.assertEqual(tuple(tensor.shape), (1, 1, 128, 128))
        self.assertTrue(torch.all(tensor == 1))
        with torch.no_grad():
            self.assertEqual(UNet().eval()(tensor).shape, tensor.shape)

    def test_standby(self):
        with patch.object(engine, 'model_loaded', False), TestClient(app) as client:
            self.assertEqual(client.get('/health').json()['status'], 'STANDBY')
            response = client.post('/api/analyze', files={'file': ('slice.png', b'x', 'image/png')})
            self.assertEqual(response.status_code, 503)

    def test_empty_input(self):
        with TestClient(app) as client:
            response = client.post('/api/analyze', files={'file': ('empty.png', b'', 'image/png')})
            self.assertEqual(response.status_code, 400)
