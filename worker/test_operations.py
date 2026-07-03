import unittest

from operations import UnsupportedOperationError, run_operation


class OperationsTest(unittest.TestCase):
    def test_uppercase(self):
        self.assertEqual(run_operation("UPPERCASE", "hello"), "HELLO")

    def test_lowercase(self):
        self.assertEqual(run_operation("LOWERCASE", "HELLO"), "hello")

    def test_reverse_string(self):
        self.assertEqual(run_operation("REVERSE_STRING", "abc"), "cba")

    def test_word_count(self):
        self.assertEqual(run_operation("WORD_COUNT", "one two three"), "3")

    def test_unsupported_operation(self):
        with self.assertRaises(UnsupportedOperationError):
            run_operation("UNKNOWN", "abc")


if __name__ == "__main__":
    unittest.main()
