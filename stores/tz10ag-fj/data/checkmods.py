import sys
mods = ['PIL','numpy','cv2','scipy','skimage','pytesseract','easyocr']
for m in mods:
    try:
        __import__(m)
        print(m, 'OK')
    except Exception as e:
        print(m, 'NO', type(e).__name__)
