import unittest, monitor
from unittest.mock import Mock

class Tests(unittest.TestCase):
    def setUp(self):
        self.env=dict(API_URL='https://api.example.org', PUBLIC_KEY='public', HC_URL='https://hc-ping.com/'+'00000000-0000-0000-0000-000000000000')
    def test_ok(self):
        f=Mock(side_effect=[b'[{"id":1}]',b'OK'])
        monitor.check(self.env,f)
        self.assertEqual(f.call_count,2)
        f.assert_called_with(self.env['HC_URL'],{})
    def test_fail(self):
        for bad in [b'[]',b'error',TimeoutError(),b'[{"id":2}]']:
            f=Mock(side_effect=[bad])
            with self.assertRaises((TimeoutError,ValueError)):
                monitor.check(self.env,f)
            self.assertEqual(f.call_count,1)
    def test_local(self):
        f=Mock(return_value=b'[{"id":1}]')
        monitor.check(dict(self.env,HC_URL='',API_URL='http://127.0.0.1:8000'),f)
        self.assertEqual(f.call_count,1)
    def test_insecure(self):
        f=Mock()
        with self.assertRaises(ValueError):
            monitor.check(dict(self.env,API_URL='http://example.org'),f)
        f.assert_not_called()
